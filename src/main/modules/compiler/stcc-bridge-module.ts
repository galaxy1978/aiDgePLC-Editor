/**
 * @brief stCC桥接模块
 * @details 该模块负责使用stCC工具注入stCC桥接代码。
 * @param options stCC桥接模块选项
 * @param options.stccBinaryPath stCC工具的二进制文件路径。
 * @param options.hostPlatform 主机平台，用于确定是否需要添加.exe扩展名。
 * @author 宋炜
 */
import { spawn } from 'node:child_process'

type HandleOutputDataCallback = (chunk: Buffer | string, logLevel?: 'info' | 'error') => void

interface StccBridgeModuleOptions {
  stccBinaryPath: string
  hostPlatform: string
}

class StccBridgeModule {
  private stccBinaryPath: string
  private hostPlatform: string

  constructor(options: StccBridgeModuleOptions) {
    this.stccBinaryPath = options.stccBinaryPath
    this.hostPlatform = options.hostPlatform
  }

  async handleRunStcc(
    sourceTargetFolderPath: string,
    handleOutputData: HandleOutputDataCallback,
  ): Promise<void> {
    handleOutputData('Starting stCC bridge code injection...', 'info')

    let stccBinaryPath = this.stccBinaryPath

    if (this.hostPlatform === 'win32') {
      stccBinaryPath = stccBinaryPath + '.exe'
    }

    handleOutputData(`stccBinaryPath: ${stccBinaryPath}`, 'info')

    const stccArgs = ['-d', '"' + sourceTargetFolderPath + '"']

    handleOutputData(`stccArgs: ${stccArgs.join(' ')}`, 'info')
    return new Promise<void>((resolve, reject) => {
      const child = spawn(stccBinaryPath, stccArgs, {
        shell: true,
        cwd: sourceTargetFolderPath,
      })

      let stderrData = ''

      child.stdout?.on('data', (data: Buffer) => {
        const dataString = data.toString()
        handleOutputData(dataString, 'info')
      })

      child.stderr?.on('data', (data: Buffer) => {
        stderrData += data.toString()
        handleOutputData(data.toString(), 'error')
      })

      child.on('close', (code) => {
        if (code === 0) {
          handleOutputData('stCC bridge code injection completed successfully', 'info')
          resolve()
        } else {
          handleOutputData(`stCC process exited with code ${code}`, 'error')
          reject(new Error(`stCC process failed with exit code ${code}: ${stderrData}`))
        }
      })

      child.on('error', (error: Error) => {
        handleOutputData(`stCC error: ${error.message}`, 'error')
        reject(error)
      })
    })
  }
}

export { StccBridgeModule }
export type { HandleOutputDataCallback,StccBridgeModuleOptions }
