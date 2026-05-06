#!/bin/bash

# OpenPLC Editor 编译控制脚本
# 仅支持 Linux 平台

set -e

echo "=== OpenPLC Editor 编译控制脚本 (Linux 平台) ==="

# 显示帮助信息
show_help() {
    echo "使用方法: $0 [选项] <项目目录>"
    echo ""
    echo "选项:"
    echo "  -h, --help      显示帮助信息"
    echo "  -t, --target    目标平台 (例如: arm64, arm32)"
    echo ""
    echo "示例:"
    echo "  $0 ./my-project"
    echo "  $0 --target arm64 ./my-project"
}

# 默认参数
TARGET=""

# 解析命令行参数
while [[ $# -gt 0 ]]; do
    case $1 in
        -h|--help)
            show_help
            exit 0
            ;;
        -t|--target)
            TARGET="$2"
            shift 2
            ;;
        *)
            break
            ;;
    esac
done

echo "配置 CMake..."
echo "目标平台: $TARGET"

# 清理旧的 CMake 缓存，确保干净的配置
rm -f CMakeCache.txt

if [ "$TARGET" = "arm64" ]; then
    echo "编译 arm64..."
    cmake .. \
        -DCMAKE_TARGET:STRING=arm64 \
        -DCMAKE_C_COMPILER:FILEPATH=aarch64-none-linux-gnu-gcc \
        -DCMAKE_AR:FILEPATH=aarch64-none-linux-gnu-ar \
        -DCMAKE_RANLIB:FILEPATH=aarch64-none-linux-gnu-ranlib \
        -DCMAKE_SYSTEM_NAME:STRING=Linux \
        -DCMAKE_BUILD_TYPE:STRING=Release
elif [ "$TARGET" = "arm32" ]; then
    echo "编译 arm32..."
    cmake .. \
        -DCMAKE_TARGET:STRING=arm32 \
        -DCMAKE_C_COMPILER:FILEPATH=arm-none-linux-gnueabihf-gcc \
        -DCMAKE_AR:FILEPATH=arm-none-linux-gnueabihf-ar \
        -DCMAKE_RANLIB:FILEPATH=arm-none-linux-gnueabihf-ranlib \
        -DCMAKE_SYSTEM_NAME:STRING=Linux \
        -DCMAKE_BUILD_TYPE:STRING=Release
else
    echo "错误：未指定有效目标平台 (arm64 或 arm32)"
    exit 1
fi

# 编译项目
echo "编译项目..."
cmake --build . --config Release

echo "编译完成！"
echo "输出文件位置: $(pwd)"
echo "=== 编译脚本执行完成 ==="
