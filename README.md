# aiDgePLC Editor

In industrial IoT and edge computing scenarios, gateway devices often need to undertake certain local logic control tasks. The traditional approach is that the gateway handles data acquisition and forwarding, while a PLC takes care of logic control — each performs its own role but they are decoupled: data exchange requires additional communication configuration, variable mapping relies on manual alignment, and troubleshooting becomes difficult when issues arise.

**aiDgePLC Editor** was developed precisely to solve this problem. It is a PLC programming environment built as a derivative of **OpenPLC Editor** (version 4.1.1), with a single core goal: make data exchange between PLC programs and the aiDgeController gateway seamless.

Project link: [https://github.com/galaxy1978/aiDgePLC-Editor.git](https://github.com/galaxy1978/aiDgePLC-Editor.git)]

## 1. What It Is and What It Is Not

Let’s clarify the boundaries:

- **What it is**: An enhanced branch of OpenPLC Editor, specifically tailored as a compilation tool for the soft-PLC functionality of the aiDgeController gateway. It retains all IEC 61131-3 programming capabilities from the official version, while adding compile-time data mapping processing, gateway data bridge code injection, and an integrated Docker‑containerized cross-compilation toolchain.

- **What it is not**: It is not a newly invented editor, nor does it add Python support. The interface and programming experience are mostly identical to OpenPLC Editor — it is built on the same Electron + React architecture as OpenPLC Editor.

## 2. The Real Problem It Solves: Data Mapping

In the soft-PLC functionality of the aiDgeController gateway, PLC programs need to read/write device data collected by the gateway. According to the documentation, users only need to follow a specific variable naming convention in the PLC program:

```
<dp|dv>_<site>_<variable>
```

For example, `dp_site0_FS` means accessing the data point `FS` under site `site0` in the device point table, which corresponds to `site0.FS` inside the gateway.

While this naming convention is straightforward, manual operations have two pain points:

1. **Manual data declarations before compilation**: Before each compilation, you would need to manually check whether variable names are correct and whether the site and data point exist — error prone.
2. **Manual bridge code injection after compilation**: After the PLC program is compiled, additional glue code for gateway communication must be added — this work is repetitive and easy to miss.

**What aiDgePLC Editor does** is automate these two steps during the compilation phase:

- **Compile‑time parsing and conversion**: The compiler automatically scans global variables in the PLC program, identifies variables that match the `dp__` or `dv__` prefixes, and converts them into data access instructions that the gateway can recognise.
- **Automatic data bridge injection**: During compilation, a gateway data bridge module is automatically inserted into the generated code, providing a real‑time variable synchronisation channel between the soft‑PLC runtime and the gateway.
- **Basic data isolation**: Depending on the variable prefix (`dp` or `dv`) and site name, data from different sources is handled separately to prevent cross‑site or cross‑type interference.

This way, users do not need to write any data exchange code manually — just name the variables in the PLC program according to the convention, and the compilation process takes care of the underlying bridging automatically.

## 3. Cross‑compilation Toolchain: Dockerized Packaging

The aiDgeController gateway supports multiple hardware platforms: x86_64, ARM32, AARCH64, and MIPS32. To run the same PLC program on different architectures, cross‑compilation is essential.

The traditional approach is to set up a compilation environment on each target device or manually configure cross‑compilation toolchains — a rather cumbersome process. aiDgePLC Editor’s approach is:

- Package the cross‑compilation toolchain into a Docker image that is distributed with the editor.
- After selecting the target platform in the editor, automatically pull or use the corresponding local Docker image to perform compilation.
- The compilation output is a `.so` dynamic library file, which can be directly uploaded to the soft‑PLC module of the aiDgeController and loaded for execution.

The whole process only requires the user to select the target platform in the editor — everything else is automated.

## 4. Complete Soft‑PLC Workflow

Looking at the overall flow together with the aiDgeController gateway (back‑end C/C++ acquisition engine + Vue3 web management interface):

1. Write control logic in **aiDgePLC Editor** using IEC 61131‑3 languages such as ladder diagrams, structured text, etc.
2. Name global variables according to the convention (`dp_site_variable` or `dv_site_variable`) to define data interaction points with the gateway.
3. Select the target hardware platform and perform compilation. The editor automatically completes data mapping processing, bridge code injection, and cross‑compilation, producing a `.so` dynamic library.
4. Upload the dynamic library via the “Soft‑PLC” module in the aiDgeController web management interface, configure the scan cycle (10 ms–10000 ms) or event‑triggered mode.
5. Start the soft‑PLC; the PLC program reads and writes gateway data through the automatically established bridge channel.

In this entire chain, **aiDgePLC Editor** plays the role of a **compilation tool** — turning the user’s PLC program into a dynamic library that the gateway can load directly, while automatically opening the data channel.

## Key Features

### 🎯 Cross‑platform support
- Supports **Windows**, **macOS**, and **Linux**
- Supports **x64** and **ARM64** (including cross‑compilation for ARM64 Linux)

### 🔧 Multi‑language programming
- **Ladder Diagram (LD)** – intuitive electrical‑logic view
- **Function Block Diagram (FBD)** – modular graphical programming
- **Structured Text (ST)** – high‑level textual programming language
- **Instruction List (IL)** – low‑level instruction programming
- **Sequential Function Chart (SFC)** – flow‑control programming

### 🖥️ Advanced code editing
- Professional code editing experience based on **Monaco Editor**
- Syntax highlighting, auto‑completion, code folding
- Built‑in support for Python and IEC 61131‑3 code

### 🏗️ Multi‑architecture cross‑compilation
- Cross‑compile ARM64 and ARM32 targets on an x64 host
- Docker‑containerised compilation environment for consistent build results
- Suitable for Raspberry Pi, ARM development boards, and other embedded devices

### 🔌 Industrial communication protocols
- Built‑in **OPC UA** server
- Supports **Modbus RTU/TCP** communication
- Integrates multiple PLC communication interfaces

### 📦 Hardware Abstraction Layer (HAL)
- Supports multiple hardware platforms: Arduino, ESP32, STM32, Raspberry Pi, etc.
- Flexible HAL extension mechanism for easy adaptation to new hardware
- Rich example projects and library files

## Technical Architecture

- **Frontend framework**: React 18 + TypeScript
- **State management**: Zustand
- **Graphical editor**: React Flow (@xyflow/react)
- **Code editing**: Monaco Editor
- **Styling solution**: Tailwind CSS + Radix UI
- **Packaging tool**: Electron + electron-builder

## Quick Start

### Requirements

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) x64 version >= 20
- [Docker](https://www.docker.com/) (for cross‑compilation)

### Installation steps

1. Clone the repository

```bash
git clone https://gitee.com/galaxy_0/ai-dge-plceditor.git
cd ai-dge-plceditor
```

2. Install dependencies

```bash
npm install
```

3. Run the development version

```bash
npm run start:dev
```

### Building a release version

```bash
npm run package
```

After building, the installation packages are located in the `release/build` directory.

## Releasing a New Version

The project uses GitHub Actions to automatically build and release all supported platforms (macOS, Windows, Linux) and architectures (x64, ARM64).

### Creating a release

Simply create and push a new tag:

```bash
git tag v4.2.0
git push origin v4.2.0
```

This will automatically:
1. Build the application for all platforms and architectures
2. Sign and notarise macOS builds
3. Create a GitHub Release containing all artefacts
4. Generate release notes based on commits since the last release

### Version numbering convention

- Use semantic versioning: `vMAJOR.MINOR.PATCH` (e.g., v4.2.0)
- For pre‑release versions, add a suffix: `v4.2.0-beta`, `v4.2.0-alpha`, `v4.2.0-rc1`

## Relationship with OpenPLC Editor

aiDgePLC Editor is an open‑source fork of OpenPLC Editor, retaining all the original functionality:

- Fully compatible with OpenPLC Runtime
- Supports standard IEC 61131‑3 programming languages
- Inherits the open architecture design
- Adds aiDgeController data bridge injection
- Adds Docker cross‑compilation functionality

We thank [Autonomy Logic](https://github.com/Autonomy-Logic) and all contributors to OpenPLC Editor.

## License

This project is open‑sourced under the GPL‑3.0 license.
