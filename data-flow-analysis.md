# 数据流分析与状态不一致风险点

## 一、数据流时序图

```mermaid
sequenceDiagram
    participant Data as data/functions.ts
    participant App as App.tsx
    participant Header as Header.tsx
    participant FunctionList as FunctionList.tsx
    participant FunctionDetail as FunctionDetail.tsx
    participant InteractiveDemo as InteractiveDemo.tsx

    Note over Data,InteractiveDemo: 应用初始化
    Data->>App: 导出 excelFunctions 数组
    App->>App: 初始化状态：selectedFunction, searchQuery, selectedCategory
    App->>Header: 传递 searchQuery, selectedCategory 及回调
    App->>FunctionList: 传递 filteredFunctions, selectedFunction 及 onSelectFunction 回调
    App->>FunctionDetail: 传递 selectedFunction 及 onClose 回调

    Note over Data,InteractiveDemo: 搜索/分类过滤流程
    Header->>App: 用户输入搜索词，触发 onSearchChange
    App->>App: 更新 searchQuery，重新计算 filteredFunctions
    App->>FunctionList: 传递新的 filteredFunctions
    FunctionList->>FunctionList: 重新渲染函数列表

    Header->>App: 用户选择分类，触发 onCategoryChange
    App->>App: 更新 selectedCategory，重新计算 filteredFunctions
    App->>FunctionList: 传递新的 filteredFunctions
    FunctionList->>FunctionList: 重新渲染函数列表

    Note over Data,InteractiveDemo: 函数选择流程
    FunctionList->>App: 用户点击函数，触发 onSelectFunction(func)
    App->>App: 更新 selectedFunction 状态
    App->>FunctionDetail: 传递新的 selectedFunction
    FunctionDetail->>FunctionDetail: 渲染函数详情
    FunctionDetail->>InteractiveDemo: 传递 func 属性

    Note over Data,InteractiveDemo: 交互演示流程
    InteractiveDemo->>InteractiveDemo: 检测到 func.id 变化，重置内部状态（inputs, result, error）
    InteractiveDemo->>InteractiveDemo: 根据 func.id 渲染对应输入框
    InteractiveDemo->>InteractiveDemo: 用户输入参数，更新 inputs 状态
    InteractiveDemo->>InteractiveDemo: 用户点击计算，执行 calculateResult()
    InteractiveDemo->>InteractiveDemo: 根据 func.id 执行硬编码计算逻辑，更新 result 或 error
```

## 二、状态不一致风险点

### 1. **`InteractiveDemo` 状态重置依赖 `func.id` 的风险**
- **位置**：`InteractiveDemo.tsx:16-20`
- **问题**：`useEffect` 仅依赖 `func.id` 来重置状态，如果两个不同的函数对象有相同的 id（虽然 unlikely，但理论上可能），或者函数对象的其他属性变化而 id 不变，状态不会正确重置。
- **建议**：考虑使用 `func` 对象本身作为依赖，或者确保 `func.id` 在整个应用中是唯一且不可变的。

### 2. **`FunctionDetail` 的 `copiedIndex` 状态在函数切换时不会重置**
- **位置**：`FunctionDetail.tsx:13`
- **问题**：当用户复制了一个函数的公式后切换到另一个函数，`copiedIndex` 状态不会重置，可能导致新函数的复制按钮显示错误的状态。
- **建议**：在 `FunctionDetail` 中添加 `useEffect`，当 `func` 变化时重置 `copiedIndex` 为 `null`。

### 3. **`InteractiveDemo` 的输入框渲染与 `data` 层参数定义脱节**
- **位置**：`InteractiveDemo.tsx:104-162`
- **问题**：`renderInputs` 函数根据 `func.id` 硬编码渲染输入框，没有根据 `func.parameters` 动态生成。如果 `data/functions.ts` 中定义的参数发生变化，UI 不会自动更新，可能导致输入参数与函数期望不匹配。
- **建议**：重构 `renderInputs` 函数，根据 `func.parameters` 动态生成输入框，确保与数据层定义一致。

### 4. **`InteractiveDemo` 的计算逻辑与 `data` 层函数定义脱节**
- **位置**：`InteractiveDemo.tsx:23-95`
- **问题**：`calculateResult` 函数硬编码了计算逻辑，与 `data/functions.ts` 中定义的函数参数没有关联。当添加新函数或修改现有函数时，需要手动更新两处代码，容易出现不一致。
- **建议**：考虑在 `data/functions.ts` 中为每个函数添加计算逻辑的引用或配置，使 `calculateResult` 可以动态调用。

### 5. **`InteractiveDemo` 公式显示逻辑不通用**
- **位置**：`InteractiveDemo.tsx:197`
- **问题**：公式显示使用 `Object.values(inputs).filter(v => v).join(', ')`，这对于需要特定参数顺序的函数（如 IF、VLOOKUP）可能不正确，因为 `Object.values()` 不保证顺序。
- **建议**：根据 `func.parameters` 的顺序来构建公式字符串，确保参数顺序正确。

### 6. **`App.tsx` 的 `filteredFunctions` 未使用 `useMemo` 优化**
- **位置**：`App.tsx:14-19`
- **问题**：每次渲染时都会重新计算 `filteredFunctions`，虽然目前函数数量不多不会有性能问题，但当函数数量增加时可能会影响性能。
- **建议**：使用 `useMemo` 钩子缓存 `filteredFunctions` 的计算结果，仅在 `searchQuery` 或 `selectedCategory` 变化时重新计算。

### 7. **`InteractiveDemo` 中函数支持检查逻辑重复**
- **位置**：`InteractiveDemo.tsx:105, 125, 173`
- **问题**：在 `renderInputs` 和 JSX 渲染中多次检查 `func.id` 是否为支持的函数，代码重复且容易遗漏。
- **建议**：创建一个支持函数的配置对象，统一管理支持的函数及其渲染和计算逻辑。