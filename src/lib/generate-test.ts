interface MethodInfo {
  name: string;
  returnType: string;
  params: { type: string; name: string }[];
}

interface ClassInfo {
  name: string;
  methods: MethodInfo[];
}

const getPrimitivePlaceholder = (type: string, name: string, isMockito: boolean): string => {
  const normalizedType = type.toLowerCase();
  switch (normalizedType) {
    case 'int':
    case 'integer':
    case 'long':
      return `0; // TODO: Initialize with a valid test value for ${name}`;
    case 'double':
      return `0.0; // TODO: Initialize with a valid test value for ${name}`;
    case 'float':
      return `0.0f; // TODO: Initialize with a valid test value for ${name}`;
    case 'short':
      return `(short) 0; // TODO: Initialize with a valid test value for ${name}`;
    case 'byte':
      return `(byte) 0; // TODO: Initialize with a valid test value for ${name}`;
    case 'char':
    case 'character':
      return `'\0'; // TODO: Initialize with a valid test value for ${name}`;
    case 'boolean':
      return `false; // TODO: Initialize with a valid test value for ${name}`;
    case 'string':
      return `"${name}"; // TODO: Initialize with a valid test value for ${name}`;
    default:
      if (normalizedType.includes('<')) {
        if (normalizedType.startsWith('list') || normalizedType.startsWith('arraylist')) return `new java.util.ArrayList<>(); // TODO: Populate list for ${name}`;
        if (normalizedType.startsWith('map') || normalizedType.startsWith('hashmap')) return `new java.util.HashMap<>(); // TODO: Populate map for ${name}`;
        if (normalizedType.startsWith('set') || normalizedType.startsWith('hashset')) return `new java.util.HashSet<>(); // TODO: Populate set for ${name}`;
      }
      if (isMockito) {
        return `mock(${type}.class); // TODO: Initialize or configure mock for ${name}`;
      }
      return `null; // TODO: Initialize with a concrete instance for ${name}, e.g., new ${type}()`;
  }
};

export const parseJavaCode = (code: string): ClassInfo => {
  const classRegex = /(?:public|protected|private|static|\s)*class\s+(\w+)/;
  const classMatch = code.match(classRegex);
  if (!classMatch) throw new Error("No public class found.");

  const className = classMatch[1];
  const methods: MethodInfo[] = [];
  const methodRegex = /public\s+(?:static\s+)?([\w<>[\].,\s]+?)\s+(\w+)\s*\(([^)]*)\)/g;

  let match;
  while ((match = methodRegex.exec(code)) !== null) {
    const returnType = match[1].trim();
    const methodName = match[2].trim();
    const paramsString = match[3].trim();
    
    if (methodName === className) continue; // Skip constructors

    const params = paramsString
      ? paramsString.split(',').map(p => {
          const parts = p.trim().split(/\s+/);
          const name = parts.pop()!;
          const type = parts.join(' ');
          return { type, name };
        })
      : [];

    methods.push({ name: methodName, returnType, params });
  }

  if (methods.length === 0) {
    throw new Error("No public methods found in the class.");
  }

  return { name: className, methods };
};

const generateJUnitMethod = (classInfo: ClassInfo, method: MethodInfo): string => {
  const capitalizedMethodName = method.name.charAt(0).toUpperCase() + method.name.slice(1);
  const instanceName = classInfo.name.charAt(0).toLowerCase() + classInfo.name.slice(1);

  const paramDeclarations = method.params.length > 0
    ? method.params.map(p => `        ${p.type} ${p.name} = ${getPrimitivePlaceholder(p.type, p.name, false)}`).join('\n')
    : '        // No parameters to arrange';
  const paramNames = method.params.map(p => p.name).join(', ');

  let assertion;
  if (method.returnType !== 'void') {
    assertion = `// TODO: Define the expected result based on the arranged inputs.
        // ${method.returnType} expected = ...; 
        // assertEquals(expected, result);
        assertNotNull(result, "The result should not be null.");`;
  } else {
    assertion = `// TODO: Verify the state of the object or any side effects.
        // For example, if the method modifies a field, assert its new value.
        // assertEquals(expectedFieldValue, ${instanceName}.getSomeField());
        // If it interacts with other objects, you might need Mockito to verify those interactions.`;
  }

  return `    /**
     * Test case for the {@code ${method.name}} method.
     */
    @Test
    void test${capitalizedMethodName}() {
        // ARRANGE: Set up the test conditions
        ${classInfo.name} ${instanceName} = new ${classInfo.name}(); // Create an instance of the class under test
${paramDeclarations}

        // ACT: Call the method being tested
        ${method.returnType === 'void' ? '' : `${method.returnType} result = `}${instanceName}.${method.name}(${paramNames});

        // ASSERT: Check if the results are as expected
        ${assertion}
    }`;
};

const generateJUnitTest = (classInfo: ClassInfo, methodName?: string): string => {
  const methodsToTest = methodName 
    ? classInfo.methods.filter(m => m.name === methodName)
    : classInfo.methods;

  if (methodsToTest.length === 0 && methodName) {
    throw new Error(`Method '${methodName}' not found or is not public.`);
  }
    
  const testMethods = methodsToTest.map(method => generateJUnitMethod(classInfo, method)).join('\n\n');

  return `import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;
// For more complex scenarios, you might need Mockito. To use it, uncomment the following lines:
// import static org.mockito.Mockito.*;
// import org.mockito.Mock;
// import org.mockito.InjectMocks;
// import org.mockito.junit.jupiter.MockitoExtension;
// import org.junit.jupiter.api.extension.ExtendWith;

/**
 * ========================================================================
 * HOW TO USE THIS TEST FILE
 * ========================================================================
 *
 * 1.  ARRANGE: Inside each test method, the "ARRANGE" block is where you
 *     set up the test. This includes:
 *     - Initializing the parameters for the method you are testing.
 *     - Creating instances of any dependency objects if required.
 *
 * 2.  ACT: The "ACT" block is where you call the method you are testing
 *     with the parameters you arranged.
 *
 * 3.  ASSERT: The "ASSERT" block is where you verify the outcome.
 *     - If the method returns a value, use assertions like assertEquals()
 *       to check if the actual result matches your expected result.
 *     - If the method is 'void' (doesn't return a value), you should assert
 *       that the object's state has changed as expected (e.g., a field was updated).
 *     - If using Mockito, you can use verify() to check that methods on your
 *       mocked dependencies were called correctly.
 *
 * 4.  Dependencies: If your class has dependencies (other classes it
 *     interacts with), you may need to use a mocking framework like Mockito.
 *     This allows you to isolate your class and test its logic in a controlled
 *     environment. Uncomment the Mockito-related imports above to get started.
 *
 * ========================================================================
 */
class ${classInfo.name}Test {

    private ${classInfo.name} ${classInfo.name.charAt(0).toLowerCase() + classInfo.name.slice(1)};

    @BeforeEach
    void setUp() {
        // This method is called before each test.
        // You can set up common objects or configurations here.
        ${classInfo.name.charAt(0).toLowerCase() + classInfo.name.slice(1)} = new ${classInfo.name}();
    }

${testMethods}
}
`;
};

const generateMockitoMethod = (classInfo: ClassInfo, method: MethodInfo): string => {
  const capitalizedMethodName = method.name.charAt(0).toUpperCase() + method.name.slice(1);
  const instanceName = classInfo.name.charAt(0).toLowerCase() + classInfo.name.slice(1);
  
  const paramDeclarations = method.params.length > 0
    ? method.params.map(p => `        ${p.type} ${p.name} = ${getPrimitivePlaceholder(p.type, p.name, true)}`).join('\n')
    : '        // No parameters to arrange';
  const paramNames = method.params.map(p => p.name).join(', ');

  const whens = `// TODO: Set up mock behavior for any dependencies.
        // Example: when(dependency.someMethod(anyString())).thenReturn(expectedValue);`;

  let assertion;
  if (method.returnType !== 'void') {
    assertion = `// TODO: Define the expected result and assert it.
        // ${method.returnType} expected = ...;
        // assertEquals(expected, result);
        assertNotNull(result, "The result should not be null.");`;
  } else {
    assertion = `// TODO: Verify that the expected interactions with mocks occurred.
        // Example: verify(dependency, times(1)).someMethod("someArgument");`;
  }

  return `    /**
     * Test case for the {@code ${method.name}} method.
     */
    @Test
    void test${capitalizedMethodName}() {
        // ARRANGE: Set up mock behaviors and test parameters
${paramDeclarations}
        ${whens}

        // ACT: Call the method being tested
        ${method.returnType === 'void' ? '' : `${method.returnType} result = `}${instanceName}.${method.name}(${paramNames});

        // ASSERT: Verify the results and interactions
        ${assertion}
    }`;
};


const generateMockitoTest = (classInfo: ClassInfo, methodName?: string): string => {
  const methodsToTest = methodName 
    ? classInfo.methods.filter(m => m.name === methodName)
    : classInfo.methods;
    
  if (methodsToTest.length === 0 && methodName) {
    throw new Error(`Method '${methodName}' not found or is not public.`);
  }

  const testMethods = methodsToTest.map(method => generateMockitoMethod(classInfo, method)).join('\n\n');
  const instanceName = classInfo.name.charAt(0).toLowerCase() + classInfo.name.slice(1);

  return `import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import static org.mockito.Mockito.*;
import static org.junit.jupiter.api.Assertions.*;

/**
 * ========================================================================
 * HOW TO USE THIS MOCKITO TEST FILE
 * ========================================================================
 *
 * 1.  @Mock Dependencies: Declare fields for classes your main class
 *     depends on using the @Mock annotation. Mockito will create mock
 *     objects for these.
 *     Example:
 *     // @Mock
 *     // private DatabaseService databaseService;
 *
 * 2.  @InjectMocks: Use the @InjectMocks annotation on the field for the
 *     class you are testing. Mockito will try to inject the @Mock fields
 *     into this object.
 *
 * 3.  ARRANGE (when-then): In the "ARRANGE" block of your test, define how
 *     your mocks should behave using 'when(...).thenReturn(...)'. This is
 *     where you control the environment for your test.
 *     Example:
 *     // when(databaseService.getUser(1L)).thenReturn(new User("Test User"));
 *
 * 4.  ACT: Call the method you want to test on your @InjectMocks instance.
 *
 * 5.  ASSERT (verify/assertEquals):
 *     - If the method returns a value, use assertions like assertEquals()
 *       to check if it's correct.
 *     - For 'void' methods, use 'verify()' to check that your class
 *       interacted with its dependencies as expected.
 *     Example:
 *     // verify(notificationService, times(1)).sendWelcomeEmail("test@example.com");
 *
 * ========================================================================
 */
@ExtendWith(MockitoExtension.class)
class ${classInfo.name}Test {

    // TODO: Declare your class's dependencies here with the @Mock annotation.
    // @Mock
    // private DependencyType dependency;

    @InjectMocks
    private ${classInfo.name} ${instanceName};

${testMethods}
}
`;
};


export const generateTest = (code: string, type: 'junit' | 'mockito', methodName?: string): string => {
  try {
    const classInfo = parseJavaCode(code);
    if (type === 'junit') {
      return generateJUnitTest(classInfo, methodName);
    } else {
      return generateMockitoTest(classInfo, methodName);
    }
  } catch (e) {
    if (e instanceof Error) {
        return `// Could not generate test: ${e.message}\n// Please make sure the input is a valid Java class structure.`;
    }
    return `// Could not generate test due to an unknown error.`;
  }
};
