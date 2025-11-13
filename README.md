# UnitTest Generator

A powerful and intuitive in-browser tool designed to accelerate your Java development workflow by automatically generating unit tests for your Java classes. Built with Next.js and ShadCN UI, this application offers a seamless experience directly in your browser without any backend or AI services.

## Features

- **Java Code Input**: Paste your Java class into a feature-rich Monaco editor with syntax highlighting.
- **Framework Selection**: Choose between **JUnit** (for standard unit tests) and **Mockito** (for tests involving mocked dependencies).
- **Granular Test Generation**:
  - Generate tests for the **entire class** at once.
  - Select a **specific method** from a dropdown to generate a targeted test case.
- **Intelligent Code Parsing**: The tool parses your Java code to identify the class name, methods, return types, and parameters to generate accurate test stubs.
- **Informative Placeholders**: Generated tests include clear `// TODO:` comments and context-aware placeholder values to guide you in completing the test logic.
- **Detailed Instructions**: Each generated test file comes with a comprehensive header explaining how to effectively use and complete the tests.
- **Convenient Utilities**:
  - **Copy to Clipboard**: Instantly copy the generated test code.
  - **Download File**: Download the test as a correctly named `.java` file (e.g., `CalculatorTest.java`).
- **Modern UI**:
  - A clean and responsive interface.
  - **Light/Dark Mode**: Switch themes for your viewing comfort.

## How to Use

1.  **Paste Your Code**: Open the application and paste your Java class code into the "Java Input" editor on the left.
2.  **Select Test Type**: Use the dropdown in the header to select either `JUnit` or `Mockito` as your desired testing framework.
3.  **Choose a Method (Optional)**: A dropdown above the input editor will populate with all public methods from your class. Select a specific method, or leave it as "Entire Class" to generate tests for all methods.
4.  **Generate**: Click the "Generate Test" button.
5.  **Review Output**: The generated unit test will appear in the "Generated Unit Test" editor on the right.
6.  **Use the Code**: Use the "Copy Code" or "Download File" buttons to save your new test case.
7.  **Complete the Test**: Open the generated file in your IDE and fill in the `// TODO:` sections with your specific assertion logic and test values.

## Technology Stack

- **Framework**: [Next.js](https://nextjs.org/) (with App Router)
- **UI**: [React](https://reactjs.org/), [TypeScript](https://www.typescriptlang.org/)
- **Component Library**: [ShadCN UI](https://ui.shadcn.com/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Code Editor**: [Monaco Editor](https://microsoft.github.io/monaco-editor/) (the engine that powers VS Code)
- **Icons**: [Lucide React](https://lucide.dev/)

## Getting Started (for Developers)

To run this project locally, follow these steps:

1.  **Clone the repository**:

    ```bash
    git clone https://github.com/your-repo/unit-test-generator.git
    cd unit-test-generator
    ```

2.  **Install dependencies**:

    ```bash
    npm install
    ```

3.  **Run the development server**:
    ```bash
    npm run dev
    ```

Open [http://localhost:9002](http://localhost:9002) with your browser to see the result.
