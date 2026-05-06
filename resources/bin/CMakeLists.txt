# aidDgeRuntime 工程管理文件

cmake_minimum_required(VERSION 3.16)

# 目标平台设置 - 必须作为缓存变量定义
if(NOT DEFINED CMAKE_TARGET)
    message(FATAL_ERROR "CMAKE_TARGET is not defined. Please use -DCMAKE_TARGET=arm64 or -DCMAKE_TARGET=arm32")
endif()

if(CMAKE_TARGET STREQUAL "arm64")
    message(STATUS "Target platform: arm64")
    set(CROSS_FLAGS "-march=armv8-a")
    add_compile_definitions(CROSS ARM64)
elseif(CMAKE_TARGET STREQUAL "arm32")
    message(STATUS "Target platform: arm32")
    set(CROSS_FLAGS "-march=armv7-a")
    add_compile_definitions(CROSS ARM32)
else()
    message(FATAL_ERROR "CMAKE_TARGET is invalid: '${CMAKE_TARGET}'. Please use -DCMAKE_TARGET=arm64 or -DCMAKE_TARGET=arm32")
endif()

project(aidDgeRuntime VERSION 4.1.1 LANGUAGES C)

# 设置 C 标准
set(CMAKE_C_STANDARD 11)
set(CMAKE_C_STANDARD_REQUIRED ON)

# 编译选项
add_compile_options(-O3 -DNDEBUG ${CROSS_FLAGS})

# 平台特定设置
add_compile_definitions(LINUX)
set(PLATFORM_LIBS pthread rt m)

# 包含目录
include_directories(
    ${CMAKE_SOURCE_DIR}
    ${CMAKE_SOURCE_DIR}/lib
)

# 源文件
file(GLOB_RECURSE SOURCES
    ${CMAKE_SOURCE_DIR}/*.c
    ${CMAKE_SOURCE_DIR}/lib/*.c
)

# 排除不需要的文件
list(FILTER SOURCES EXCLUDE REGEX "./POUS.c")
list(FILTER SOURCES EXCLUDE REGEX "./debug.c")

# 创建共享库
add_library(plc SHARED ${SOURCES})

# 链接库
target_link_libraries(plc ${PLATFORM_LIBS})

# 构建信息
message(STATUS "Project: ${PROJECT_NAME} ${PROJECT_VERSION}")
message(STATUS "Build type: ${CMAKE_BUILD_TYPE}")
message(STATUS "Output directory: ${CMAKE_BINARY_DIR}")
