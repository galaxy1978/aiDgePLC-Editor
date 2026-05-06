/**
 * @brief 交叉编译模块
 * @details 该模块负责使用Docker进行PLC项目的交叉编译。
 * @param options 交叉编译选项
 * @param options.dockerImage 用于编译的Docker镜像，默认值为aidgplc/cross-compiler:latest'
 */
import { exec, spawn } from 'node:child_process'
import { promisify } from 'node:util'
import * as fs from 'node:fs'
import * as path from 'node:path'

type HandleOutputDataCallback = (chunk: Buffer | string, logLevel?: 'info' | 'error') => void

interface CompilerCrossOptions {
  dockerImage?: string
}

type CrossCompilerTarget = 'aarch64-linux' | 'arm32-linux' | 'native'

const CROSS_COMPILER_IMAGES: Record<Exclude<CrossCompilerTarget, 'native'>, string> = {
  'aarch64-linux': 'arm-cross-builder:latest',
  'arm32-linux': 'arm-cross-builder:latest',
}

const DEVELOPMENT_MODE = process.env.NODE_ENV === 'development'

class CompilerCrossModule {
  private dockerImage: string
  private dockerAvailable: boolean | null = null

  constructor(options: CompilerCrossOptions) {
    this.dockerImage = options.dockerImage || 'arm-cross-builder:latest'
  }

  checkDockerAvailability(): boolean {
    return true
  }

  async runCrossCompilation( compilationPath: string, _boardTarget: string, dockerImage: string, target: string,
    handleOutputData: HandleOutputDataCallback, ): Promise<{ success: boolean; exitCode: number; output: string }> {
    const isDockerAvailable = this.checkDockerAvailability()

    if (!isDockerAvailable) {
      handleOutputData('Docker is not available. Please install Docker to use cross-compilation.', 'error')
      return {
        success: false,
        exitCode: -1,
        output: 'Docker is not installed or not running',
      }
    }

    handleOutputData('Starting Docker cross-compilation...', 'info')
    handleOutputData(`Using Docker image: ${dockerImage}`, 'info')
    handleOutputData(`Target platform: ${target}`, 'info')

    const compileTarget = target === 'aarch64-linux' ? 'arm64' : target === 'arm32-linux' ? 'arm32' : 'arm64'
    handleOutputData(`Compiling for target: ${compileTarget}`, 'info')

    const compileCommand = `./compile.sh --target ${compileTarget} /workspace/`
    handleOutputData(`Compiling with command: ${compileCommand}`, 'info')

    return new Promise<{ success: boolean; exitCode: number; output: string }>((resolve, reject) => {
      const bashCommand = `bash -c "cd /workspace/build && ${compileCommand} && cp libplc.so /workspace/plc.so"`
      const dockerCommand = `docker run -v "${compilationPath}/src:/workspace/" ${dockerImage} ${bashCommand}`

      handleOutputData(`Executing: ${dockerCommand}`, 'info')

      const child = spawn('powershell.exe', ['-Command', dockerCommand], {
        cwd: compilationPath,
      })

      let outputData = ''
      let errorData = ''

      child.stdout?.on('data', (data: Buffer) => {
        const dataString = data.toString()
        outputData += dataString
        handleOutputData(dataString, 'info')
      })

      child.stderr?.on('data', (data: Buffer) => {
        const dataString = data.toString()
        errorData += dataString
        handleOutputData(dataString, 'error')
      })

      child.on('close', (code) => {
        const exitCode = code ?? -1

        if (exitCode === 0) {
          handleOutputData('Docker cross-compilation completed successfully', 'info')
          resolve({
            success: true,
            exitCode,
            output: outputData,
          })
        } else {
          handleOutputData(`Docker cross-compilation failed with exit code ${exitCode}`, 'error')
          resolve({
            success: false,
            exitCode,
            output: errorData || outputData,
          })
        }
      })

      child.on('error', (error: Error) => {
        handleOutputData(`Docker cross-compilation error: ${error.message}`, 'error')
        reject(error)
      })
    })
  }

  async compileWithDocker(
    compilationPath: string,
    boardTarget: string,
    crossCompiler: CrossCompilerTarget,
    handleOutputData: HandleOutputDataCallback,
  ): Promise<boolean> {
    if (crossCompiler === 'native') {
      handleOutputData('Native compilation selected, skipping cross-compilation', 'info')
      return true
    }

    const isDockerAvailable = await this.checkDockerAvailability()

    if (!isDockerAvailable) {
      handleOutputData('Docker is not available for cross-compilation', 'error')
      return false
    }

    const dockerImage = CROSS_COMPILER_IMAGES[crossCompiler]
    const imageExists = await this.checkImageExists(dockerImage)

    if (!imageExists) {
      handleOutputData(`Docker image ${dockerImage} not found. Attempting to pull...`, 'info')
      const pullSuccess = await this.pullDockerImage(handleOutputData, dockerImage)

      if (!pullSuccess) {
        handleOutputData('Failed to pull Docker image. Cross-compilation cannot proceed.', 'error')
        return false
      }
    }
    const cPath = compilationPath + '\\src\\'
    const buildPath = path.join(cPath, 'build')
    const resourceBinPath = DEVELOPMENT_MODE
      ? path.join(process.cwd(), 'resources', 'bin')
      : path.join(process.resourcesPath || '', 'bin')

    try {
      if (!fs.existsSync(buildPath)) {
        fs.mkdirSync(buildPath, { recursive: true })
        handleOutputData(`Created build directory: ${buildPath}`, 'info')
      }
      handleOutputData(`Build directory ready: ${buildPath}`, 'info')

      const cmakeListsSrc = path.join(resourceBinPath, 'CMakeLists.txt')
      const compileShSrc = path.join(resourceBinPath, 'compile.sh')
      const cmakeListsDest = path.join(cPath, 'CMakeLists.txt')
      const compileShDest = path.join(buildPath, 'compile.sh')

      if (fs.existsSync(cmakeListsSrc)) {
        fs.copyFileSync(cmakeListsSrc, cmakeListsDest)
        handleOutputData(`Copied CMakeLists.txt to ${cmakeListsDest}`, 'info')
      } else {
        handleOutputData(`Warning: CMakeLists.txt not found at ${cmakeListsSrc}`, 'error')
      }

      if (fs.existsSync(compileShSrc)) {
        fs.copyFileSync(compileShSrc, compileShDest)
        fs.chmodSync(compileShDest, '755')
        handleOutputData(`Copied compile.sh to ${compileShDest}`, 'info')
      } else {
        handleOutputData(`Warning: compile.sh not found at ${compileShSrc}`, 'error')
      }
    } catch (error) {
      handleOutputData(`Failed to copy build files: ${(error as Error).message}`, 'error')
      return false
    }

    const result = await this.runCrossCompilation(compilationPath, boardTarget, dockerImage, crossCompiler,  handleOutputData)
    return result.success
  }

  private async checkImageExists(imageName: string): Promise<boolean> {
    //const executeCommand = promisify(exec)

    try {
      //await executeCommand(`docker image inspect ${imageName} > /dev/null 2>&1`)
      return true
    } catch {
      return false
    }
  }

  private async pullDockerImage(handleOutputData: HandleOutputDataCallback, dockerImage: string): Promise<boolean> {
    handleOutputData(`Pulling Docker image: ${dockerImage}`, 'info')

    return new Promise<boolean>((resolve) => {
      const child = spawn('docker', ['pull', dockerImage], {
        shell: true,
      })

      child.stdout?.on('data', (data: Buffer) => {
        handleOutputData(data.toString(), 'info')
      })

      child.stderr?.on('data', (data: Buffer) => {
        handleOutputData(data.toString(), 'error')
      })

      child.on('close', (code) => {
        if (code === 0) {
          handleOutputData('Docker image pulled successfully', 'info')
          resolve(true)
        } else {
          handleOutputData('Docker image pull failed', 'error')
          resolve(false)
        }
      })

      child.on('error', (error: Error) => {
        handleOutputData(`Docker pull error: ${error.message}`, 'error')
        resolve(false)
      })
    })
  }
}

export { CompilerCrossModule }
export type { CompilerCrossOptions, HandleOutputDataCallback }
