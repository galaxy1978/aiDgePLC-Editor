# aiDgePLC Editor

![GitHub stars](https://img.shields.io/github/stars/Autonomy-Logic/openplc-editor?color=fa6470)
![GitHub issues](https://img.shields.io/github/issues/Autonomy-Logic/openplc-editor?color=d8b22d)

<p align="center">
<img alt="draft-cover" src="assets/images/github-background.png">
</p>

## 简介

**aiDgePLC Editor** 是基于 [OpenPLC Editor](https://github.com/Autonomy-Logic/openplc-editor) 开发的下一代PLC编程IDE。它继承了OpenPLC Editor的所有核心功能，并在此基础上进行了扩展和优化，为工业自动化领域提供了更强大的开发工具。

## 核心特性

### 🎯 跨平台支持
- 支持 **Windows**、**macOS**、**Linux** 三大操作系统
- 支持 **x64** 和 **ARM64** (包括 ARM64 Linux 交叉编译) 架构

### 🔧 多语言编程
- **梯形图 (LD)** - 直观的电气逻辑视图
- **功能块图 (FBD)** - 模块化的图形编程
- **结构化文本 (ST)** - 高级文本编程语言
- **指令表 (IL)** - 低级指令编程
- **顺序功能图 (SFC)** - 流程控制编程

### 🖥️ 高级代码编辑
- 基于 **Monaco Editor** 的专业代码编辑体验
- 语法高亮、自动补全、代码折叠
- 内置 Python 和 IEC 61131-3 代码支持

### 🏗️ 多架构交叉编译
- 支持在 x64 主机上交叉编译 ARM64 和 ARM32 目标程序
- Docker 容器化编译环境，确保一致的构建结果
- 适用于 Raspberry Pi、ARM 开发板等嵌入式设备

### 🔌 工业通信协议
- 内置 **OPC UA** 服务器
- 支持 **Modbus RTU/TCP** 通信
- 集成多种 PLC 通信接口

### 📦 硬件抽象层 (HAL)
- 支持多种硬件平台：Arduino、ESP32、STM32、Raspberry Pi 等
- 灵活的 HAL 扩展机制，便于适配新硬件
- 丰富的示例项目和库文件

## 技术架构

- **前端框架**: React 18 + TypeScript
- **状态管理**: Zustand
- **图形编辑器**: React Flow (@xyflow/react)
- **代码编辑**: Monaco Editor
- **样式方案**: Tailwind CSS + Radix UI
- **打包工具**: Electron + electron-builder

## 快速开始

### 环境要求

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) x64 版本 >= 20
- [Docker](https://www.docker.com/) (用于交叉编译)

### 安装步骤

1. 克隆仓库

```bash
git clone https://gitee.com/galaxy_0/ai-dge-plceditor.git
cd ai-dge-plceditor
```

2. 安装依赖

```bash
npm install
```

3. 运行开发版本

```bash
npm run start:dev
```

### 构建发布版本

```bash
npm run package
```

构建完成后，安装包位于 `release/build` 目录。

## 发布新版本

项目使用 GitHub Actions 自动构建和发布所有支持的平台（macOS、Windows、Linux）和架构（x64、ARM64）。

### 创建发布

只需创建一个新标签并推送：

```bash
git tag v4.2.0
git push origin v4.2.0
```

这将自动完成：
1. 为所有平台和架构构建应用程序
2. 对 macOS 构建进行签名和公证
3. 创建包含所有构件的 GitHub Release
4. 基于自上次发布以来的提交生成发布说明

### 版本号规范

- 使用语义化版本：`vMAJOR.MINOR.PATCH`（例如：v4.2.0）
- 预发布版本添加后缀：`v4.2.0-beta`、`v4.2.0-alpha`、`v4.2.0-rc1`

## 与 OpenPLC Editor 的关系

aiDgePLC Editor 是 OpenPLC Editor 的开源分支，保留了所有原始功能：

- 完全兼容 OpenPLC Runtime
- 支持标准的 IEC 61131-3 编程语言
- 继承开放的架构设计
- 增加了stcc aiDgeController 数据桥注入功能
- 增加了docker交叉编译功能

我们感谢 [Autonomy Logic](https://github.com/Autonomy-Logic) 和所有 OpenPLC Editor 的贡献者。


## 许可证

本项目基于 GPL-3.0 许可证开源。
