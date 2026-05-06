import * as monaco from 'monaco-editor'

const lightThemeData: monaco.editor.IStandaloneThemeData = {
  base: 'vs',
  inherit: true,
  rules: [
    { token: 'literalCode', foreground: '#FF0000' }, // Primary color for literal code in light theme
    { token: 'keyword', foreground: '#CC0000' }, // Darker shade for keywords in light theme
    { token: 'typeKeyword', foreground: '#990000' }, // Slightly darker shade for type keywords in light theme
    { token: 'label.il', foreground: '#FF0000' }, // Primary color for label (identifier) in light theme
    { token: 'labelValue', foreground: '#990000' }, // Slightly darker shade for label (value) in light theme
    { token: 'st.keyword', foreground: '#C586C0' }, // Pink for keywords in ST language in light theme
    // TODO: fix next line
    { token: 'variable', foreground: '#000000' }, // Black for keywords in ST language in dark theme - WARNING: This is a workaround for a bad design choice, we need to fix this in the monaco editor implementation
  ],
  colors: {
    'editor.background': '#FFFFFF', // Editor background color in light theme
    'editor.foreground': '#000000', // Editor foreground color (text color) in light theme
    'editor.selectionBackground': '#FFB3B3', // Light red for selection background in light theme
    'editorLineNumber.foreground': '#FF0000', // Primary color for line numbers in light theme
    'editorLineNumber.activeForeground': '#990000', // Slightly darker shade for active line number in light theme
    'editor.lineHighlightBackground': '#FFE8E8', // Light red for current line highlight in light theme
    'editorGutter.background': '#FFFFFF', // Editor gutter background color in light theme
    'editorCursor.foreground': '#FF0000', // Primary color for cursor in light theme
  },
}

const darkThemeData: monaco.editor.IStandaloneThemeData = {
  base: 'vs-dark',
  inherit: true,
  rules: [
    { token: 'literalCode', foreground: '#FF0000' }, // Primary color for literal code in dark theme
    { token: 'keyword', foreground: '#FF6666' }, // Darker shade for keywords in dark theme
    { token: 'typeKeyword', foreground: '#CC0000' }, // Slightly darker shade for type keywords in dark theme
    { token: 'label.il', foreground: '#FF0000' }, // Primary color for label (identifier) in dark theme
    { token: 'labelValue', foreground: '#CC0000' }, // Slightly darker shade for label (value) in dark theme
    { token: 'st.keyword', foreground: '#C586C0' }, // Pink for keywords in ST language in dark theme
    // TODO: fix next line
    { token: 'variable', foreground: '#FFFFFF' }, // White for keywords in ST language in dark theme - WARNING: This is a workaround for a bad design choice, we need to fix this in the monaco editor implementation
  ],
  colors: {
    'editor.background': '#121316', // Darker background color in dark theme
    'editor.foreground': '#D4D4D4', // Light gray for text color in dark theme
    'editor.selectionBackground': '#CC0000', // Dark red for selection background in dark theme
    'editorLineNumber.foreground': '#FF0000', // Primary color for line numbers in dark theme
    'editorLineNumber.activeForeground': '#CC0000', // Slightly darker shade for active line number in dark theme
    'editor.lineHighlightBackground': '#2E2E2E', // Dark gray for current line highlight in dark theme
    'editorGutter.background': '#121316', // Editor gutter background color in dark theme
    'editorCursor.foreground': '#FF0000', // Primary color for cursor in dark theme
  },
}

export { darkThemeData, lightThemeData }
