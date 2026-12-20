import type {
  LogicProblem,
  PseudoProblem,
  QuizQuestion,
  SyntaxChallenge,
} from '@/types';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1',
    subjectId: 'dsa',
    topic: 'Complexity',
    difficulty: 'beginner',
    question: 'Which time complexity grows slowest as input size n approaches infinity?',
    options: ['O(n)', 'O(log n)', 'O(n log n)', 'O(√n)'],
    answerIndex: 1,
    explanation: 'O(log n) grows dramatically slower than polynomial or linear functions.',
    xp: 35,
  },
  {
    id: 'q2',
    subjectId: 'dsa',
    topic: 'Data Structures',
    difficulty: 'beginner',
    question: 'Which data structure follows the LIFO (Last In, First Out) principle?',
    options: ['Queue', 'Stack', 'Min-Heap', 'Graph'],
    answerIndex: 1,
    explanation: 'A stack pushes and pops elements from the top, enforcing LIFO order.',
    xp: 35,
  },
  {
    id: 'q3',
    subjectId: 'dsa',
    topic: 'Sorting',
    difficulty: 'intermediate',
    question: 'What is the worst-case time complexity of Merge Sort?',
    options: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'],
    answerIndex: 1,
    explanation: 'Merge Sort always divides arrays in half and merges linearly: O(n log n) in best, average, and worst cases.',
    xp: 45,
  },
  {
    id: 'q4',
    subjectId: 'dsa',
    topic: 'Trees',
    difficulty: 'intermediate',
    question: 'Which traversal visits Root → Left → Right?',
    options: ['Inorder', 'Preorder', 'Postorder', 'Level-order'],
    answerIndex: 1,
    explanation: 'Preorder processes the root first, making it useful for cloning/serializing trees.',
    xp: 40,
  },
  {
    id: 'q5',
    subjectId: 'dsa',
    topic: 'Graphs',
    difficulty: 'advanced',
    question: 'Which algorithm finds shortest paths even when edges have negative weights (no negative cycles)?',
    options: ['Dijkstra', 'Bellman-Ford', 'Prim’s', 'DFS'],
    answerIndex: 1,
    explanation: 'Bellman-Ford relaxes all edges V−1 times, handling negative weights safely.',
    xp: 60,
  },
  {
    id: 'q6',
    subjectId: 'os',
    topic: 'Deadlocks',
    difficulty: 'intermediate',
    question: 'Breaking "Circular Wait" is commonly implemented by:',
    options: [
      'Disabling interrupts forever',
      'Enforcing a strict global lock acquisition order',
      'Adding more CPU cores',
      'Increasing RAM size',
    ],
    answerIndex: 1,
    explanation: 'Acquiring locks in a consistent global order prevents cycles in the wait-for graph.',
    xp: 45,
  },
  {
    id: 'q7',
    subjectId: 'os',
    topic: 'Memory',
    difficulty: 'intermediate',
    question: 'What phenomenon occurs when a system spends more time swapping pages than executing code?',
    options: ['Pipelining', 'Thrashing', 'Spooling', 'Fragmenting'],
    answerIndex: 1,
    explanation: 'Thrashing happens when active working sets exceed physical RAM frames.',
    xp: 45,
  },
  {
    id: 'q8',
    subjectId: 'os',
    topic: 'Processes',
    difficulty: 'beginner',
    question: 'A process waiting for disk I/O to finish sits in which state?',
    options: ['Running', 'Blocked / Waiting', 'New', 'Terminated'],
    answerIndex: 1,
    explanation: 'Processes block in the Waiting queue until the I/O event triggers completion.',
    xp: 35,
  },
  {
    id: 'q9',
    subjectId: 'dbms',
    topic: 'SQL',
    difficulty: 'beginner',
    question: 'Which JOIN returns all rows from the left table and matched rows from the right?',
    options: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'CROSS JOIN'],
    answerIndex: 1,
    explanation: 'LEFT JOIN keeps every left-side row, filling unmatched right columns with NULL.',
    xp: 35,
  },
  {
    id: 'q10',
    subjectId: 'dbms',
    topic: 'Indexes',
    difficulty: 'intermediate',
    question: 'What is the most common downside of adding too many indexes to a write-heavy table?',
    options: [
      'SELECT queries break',
      'INSERT/UPDATE/DELETE slow down',
      'Foreign keys disappear',
      'Tables become unnormalized',
    ],
    answerIndex: 1,
    explanation: 'Every write must also update all relevant index trees.',
    xp: 45,
  },
  {
    id: 'q11',
    subjectId: 'dbms',
    topic: 'Transactions',
    difficulty: 'advanced',
    question: 'Which anomaly occurs when a transaction reads uncommitted changes that later roll back?',
    options: ['Phantom read', 'Dirty read', 'Lost update', 'Deadlock'],
    answerIndex: 1,
    explanation: 'Reading uncommitted data that may be aborted is a dirty read.',
    xp: 55,
  },
  {
    id: 'q12',
    subjectId: 'cn',
    topic: 'Protocols',
    difficulty: 'beginner',
    question: 'Which default port is used by HTTPS?',
    options: ['22', '53', '80', '443'],
    answerIndex: 3,
    explanation: 'HTTP defaults to 80; HTTPS (TLS) defaults to port 443.',
    xp: 35,
  },
  {
    id: 'q13',
    subjectId: 'cn',
    topic: 'Transport',
    difficulty: 'intermediate',
    question: 'Why do live multiplayer games frequently prefer UDP over TCP?',
    options: [
      'UDP encrypts packets automatically',
      'UDP avoids retransmission stalls for lower latency',
      'UDP guarantees packet order',
      'UDP compresses graphics',
    ],
    answerIndex: 1,
    explanation: 'Stale movement packets are worse than dropped ones, so games avoid TCP head-of-line blocking.',
    xp: 45,
  },
  {
    id: 'q14',
    subjectId: 'oop',
    topic: 'Design',
    difficulty: 'beginner',
    question: 'Method overriding is an example of which polymorphism?',
    options: ['Compile-time', 'Runtime', 'Generic', 'Macro'],
    answerIndex: 1,
    explanation: 'The JVM/runtime dispatches overridden methods dynamically based on the actual object type.',
    xp: 35,
  },
  {
    id: 'q15',
    subjectId: 'oop',
    topic: 'SOLID',
    difficulty: 'intermediate',
    question: 'Which principle recommends depending on abstractions rather than concrete classes?',
    options: [
      'Single Responsibility',
      'Open/Closed',
      'Interface Segregation',
      'Dependency Inversion',
    ],
    answerIndex: 3,
    explanation: 'Dependency Inversion decouples high-level policy from low-level implementation details.',
    xp: 45,
  },
  {
    id: 'q16',
    subjectId: 'aptitude',
    topic: 'Probability',
    difficulty: 'beginner',
    question: 'Rolling a standard 6-sided die, what is the probability of rolling a prime number?',
    options: ['1/3', '1/2', '2/3', '5/6'],
    answerIndex: 1,
    explanation: 'Primes on a die are {2, 3, 5} → 3 out of 6 = 1/2.',
    xp: 35,
  },
  {
    id: 'q17',
    subjectId: 'aptitude',
    topic: 'Combinatorics',
    difficulty: 'intermediate',
    question: 'In how many ways can 3 students be chosen from a group of 5 for a squad?',
    options: ['10', '15', '20', '60'],
    answerIndex: 0,
    explanation: 'Order does not matter: C(5, 3) = (5 × 4) / (2 × 1) = 10.',
    xp: 45,
  },
  {
    id: 'q18',
    subjectId: 'aptitude',
    topic: 'Ratios',
    difficulty: 'intermediate',
    question: 'A train travels 120 km at 60 km/h and returns at 40 km/h. What is its average speed?',
    options: ['48 km/h', '50 km/h', '52 km/h', '45 km/h'],
    answerIndex: 0,
    explanation: 'Total distance = 240 km, total time = 2h + 3h = 5h → 240 / 5 = 48 km/h.',
    xp: 50,
  },
];

export const LOGIC_PROBLEMS: LogicProblem[] = [
  {
    id: 'logic-two-sum',
    subjectId: 'dsa',
    title: 'Find Two Numbers With Target Sum',
    difficulty: 'beginner',
    statement:
      'Given an array of integers and a target integer, determine whether any two distinct elements add up to the target. Explain your approach — multiple valid solutions exist!',
    constraints: [
      'Array length can be up to 100,000 elements',
      'Values may be positive, negative, or zero',
      'You cannot use the same index twice',
    ],
    examples: [
      { input: 'nums = [2, 7, 11, 15], target = 9', output: 'true (2 + 7 = 9)' },
      { input: 'nums = [3, 2, 4], target = 6', output: 'true (2 + 4 = 6)' },
    ],
    approaches: [
      {
        name: 'Hash Map / Hash Set Complement',
        keywords: ['hash', 'map', 'set', 'complement', 'dictionary', 'seen', 'lookup', 'target -'],
        feedback: 'Optimal O(n) time, O(n) space! Storing seen elements lets you check target − num in O(1).',
        bonus: true,
      },
      {
        name: 'Sort + Two Pointers',
        keywords: ['sort', 'two pointer', 'left', 'right', 'shrink', 'converge'],
        feedback: 'Great alternative! Sorting + opposite-end pointers solves it in O(n log n) time with O(1) extra space.',
        bonus: true,
      },
      {
        name: 'Brute Force Nested Loops',
        keywords: ['nested', 'loop', 'pair', 'brute', 'all pairs', 'i and j', 'two loops'],
        feedback: 'Valid baseline O(n²) approach! Mentioning how to optimize with a HashSet or sorting earns higher score.',
      },
      {
        name: 'Binary Search After Sorting',
        keywords: ['binary search', 'sorted', 'log n'],
        feedback: 'Creative valid approach! Sorting and binary-searching the complement takes O(n log n).',
      },
    ],
    edgeCaseHints: ['duplicate', 'same element', 'negative', 'empty', 'single', 'index'],
    complexityKeywords: ['o(n)', 'o(n log n)', 'o(n^2)', 'o(n²)', 'time', 'space', 'complexity', 'linear'],
    sampleSolution:
      'Use a HashSet to store visited numbers. For each number x, check if (target - x) is already in the set. If yes, return true (ensures distinct indices). Otherwise add x to the set. Runs in O(n) time and O(n) space.',
    xp: 120,
  },
  {
    id: 'logic-cycle',
    subjectId: 'dsa',
    title: 'Detect a Cycle in a Linked List',
    difficulty: 'intermediate',
    statement:
      'Given the head of a singly linked list, determine whether the list contains a cycle (a node whose next pointer loops back to an earlier node). Explain your reasoning and trade-offs.',
    constraints: ['List may be empty or have 1 node', 'Try to minimize auxiliary memory if possible'],
    examples: [
      { input: '1 → 2 → 3 → 4 → (back to 2)', output: 'true' },
      { input: '1 → 2 → 3 → null', output: 'false' },
    ],
    approaches: [
      {
        name: 'Floyd’s Tortoise & Hare (Fast/Slow Pointers)',
        keywords: ['slow', 'fast', 'floyd', 'tortoise', 'hare', 'two step', 'meet', 'two pointer'],
        feedback: 'Gold-standard O(n) time, O(1) space! Moving fast by 2 and slow by 1 guarantees they collide inside any cycle.',
        bonus: true,
      },
      {
        name: 'Visited HashSet',
        keywords: ['hash', 'set', 'visited', 'seen', 'store node', 'address'],
        feedback: 'Clean and intuitive O(n) time, O(n) space approach storing visited node references.',
      },
    ],
    edgeCaseHints: ['null', 'empty', 'single', 'self loop', 'head'],
    complexityKeywords: ['o(1)', 'o(n)', 'space', 'time', 'constant', 'memory'],
    sampleSolution:
      'Initialize slow = head and fast = head. While fast and fast.next exist, move slow = slow.next and fast = fast.next.next. If slow === fast, a cycle exists. Handle empty/1-node list safely. O(n) time, O(1) space.',
    xp: 150,
  },
  {
    id: 'logic-rate-limiter',
    subjectId: 'cn',
    title: 'Design a Fair API Rate Limiter',
    difficulty: 'intermediate',
    statement:
      'Your campus coding portal gets flooded during placement tests. Design a strategy to limit each student to 60 requests per minute without hurting legitimate users.',
    constraints: ['Must handle sudden bursts cleanly', 'Works per user ID or IP', 'Low lookup latency'],
    examples: [
      { input: 'User sends 60 requests in 40s', output: 'All 200 OK' },
      { input: 'User sends 61st request in 42s', output: '429 Too Many Requests + Retry-After' },
    ],
    approaches: [
      {
        name: 'Token Bucket',
        keywords: ['token', 'bucket', 'refill', 'burst', 'capacity'],
        feedback: 'Industry favorite! Smoothly permits brief bursts while enforcing an average refill rate.',
        bonus: true,
      },
      {
        name: 'Sliding Window Log / Counter',
        keywords: ['sliding window', 'timestamp', 'queue', 'log', 'rolling'],
        feedback: 'Very accurate! Avoids the boundary burst spike seen in fixed windows.',
        bonus: true,
      },
      {
        name: 'Fixed Window Counter',
        keywords: ['fixed window', 'counter', 'reset', 'minute', 'redis', 'ttl'],
        feedback: 'Simple and memory-light using Redis INCR + TTL. Mentioning boundary bursts shows deep mastery.',
      },
      {
        name: 'Leaky Bucket',
        keywords: ['leaky', 'queue', 'constant rate', 'drain'],
        feedback: 'Great for smoothing traffic spikes into a steady output rate.',
      },
    ],
    edgeCaseHints: ['429', 'burst', 'distributed', 'redis', 'race', 'ip', 'retry'],
    complexityKeywords: ['o(1)', 'memory', 'space', 'time', 'latency', 'ttl'],
    sampleSolution:
      'Use a Token Bucket per user stored in Redis (atomic Lua script). Bucket holds 60 tokens, refilling 1 token/sec. On each request, refill elapsed tokens; if >= 1, decrement and allow, else return HTTP 429 with Retry-After header.',
    xp: 170,
  },
  {
    id: 'logic-lru',
    subjectId: 'os',
    title: 'Design an O(1) LRU Cache',
    difficulty: 'advanced',
    statement:
      'Design a Least Recently Used (LRU) cache supporting both get(key) and put(key, value) in O(1) average time. Explain what structures you combine and why.',
    constraints: ['Fixed positive capacity', 'Evict the least recently accessed item when full'],
    examples: [
      { input: 'cap=2, put(1,1), put(2,2), get(1), put(3,3)', output: 'Key 2 evicted; key 1 kept' },
    ],
    approaches: [
      {
        name: 'HashMap + Doubly Linked List',
        keywords: ['hash', 'map', 'doubly', 'linked list', 'head', 'tail', 'node'],
        feedback: 'Textbook optimal design! HashMap gives O(1) lookup, while the doubly linked list gives O(1) move-to-front and tail eviction.',
        bonus: true,
      },
      {
        name: 'Ordered Map / LinkedHashMap',
        keywords: ['ordered', 'linkedhashmap', 'insertion order', 'move to end'],
        feedback: 'Pragmatic approach leveraging language-provided ordered map structures (internally backed by HashMap + DLL).',
        bonus: true,
      },
    ],
    edgeCaseHints: ['update', 'existing', 'capacity', 'evict', 'null', 'dummy'],
    complexityKeywords: ['o(1)', 'constant', 'time', 'space', 'capacity'],
    sampleSolution:
      'Combine a HashMap<key, Node> with a Doubly Linked List with dummy head/tail sentinels. On get, move node to head. On put, update/insert at head and evict tail.prev if size > capacity. Both operations are O(1).',
    xp: 200,
  },
];

export const SYNTAX_CHALLENGES: SyntaxChallenge[] = [
  {
    id: 'syn-palindrome',
    subjectId: 'dsa',
    title: 'Check Palindrome String',
    difficulty: 'beginner',
    description:
      'Write a function `isPalindrome(s)` that returns true if a lowercase string reads the same forward and backward, and false otherwise.',
    functionSignature: {
      javascript: 'function isPalindrome(s)',
      python: 'def is_palindrome(s):',
      java: 'boolean isPalindrome(String s)',
      cpp: 'bool isPalindrome(string s)',
    },
    starterCode: {
      javascript: `function isPalindrome(s) {\n  // Return true if s is a palindrome\n  let left = 0;\n  let right = s.length - 1;\n  \n}`,
      python: `def is_palindrome(s):\n    # Return True if s is a palindrome\n    left, right = 0, len(s) - 1\n    `,
      java: `boolean isPalindrome(String s) {\n    int left = 0, right = s.length() - 1;\n    \n}`,
      cpp: `bool isPalindrome(string s) {\n    int left = 0, right = s.size() - 1;\n    \n}`,
    },
    hint: 'Compare characters from both ends moving inward (`while left < right`), or compare `s` with its reversed version.',
    requiredPatterns: {
      javascript: [
        { pattern: /function\s+isPalindrome|isPalindrome\s*=/, label: 'Function declaration' },
        { pattern: /while|for|reverse\s*\(/, label: 'Comparison loop or reverse' },
        { pattern: /return\s+/, label: 'Return boolean result' },
      ],
      python: [
        { pattern: /def\s+is_palindrome\s*\(/, label: 'Python function definition' },
        { pattern: /while|for|\[::-1\]/, label: 'Loop or slice reversal' },
        { pattern: /return\s+/, label: 'Return statement' },
      ],
      java: [
        { pattern: /boolean\s+isPalindrome\s*\(/, label: 'Method signature' },
        { pattern: /while|for|reverse\s*\(/, label: 'Loop or StringBuilder.reverse' },
        { pattern: /charAt|equals|reverse/, label: 'Character or string comparison' },
        { pattern: /return\s+/, label: 'Return boolean' },
      ],
      cpp: [
        { pattern: /bool\s+isPalindrome\s*\(/, label: 'Function signature' },
        { pattern: /while|for|reverse\s*\(/, label: 'Loop or std::reverse' },
        { pattern: /return\s+/, label: 'Return bool' },
      ],
    },
    jsTestCases: [
      { args: ['racecar'], expected: true, description: '"racecar" → true' },
      { args: ['hello'], expected: false, description: '"hello" → false' },
      { args: ['a'], expected: true, description: '"a" → true' },
      { args: [''], expected: true, description: '"" → true' },
    ],
    xp: 120,
  },
  {
    id: 'syn-two-sum',
    subjectId: 'dsa',
    title: 'Two Sum Indices',
    difficulty: 'intermediate',
    description:
      'Write a function `twoSum(nums, target)` that returns the pair of indices `[i, j]` whose values add up to `target`, or `[]` if none exist.',
    functionSignature: {
      javascript: 'function twoSum(nums, target)',
      python: 'def two_sum(nums, target):',
      java: 'int[] twoSum(int[] nums, int target)',
      cpp: 'vector<int> twoSum(vector<int>& nums, int target)',
    },
    starterCode: {
      javascript: `function twoSum(nums, target) {\n  const seen = new Map();\n  // Loop through nums and check complement\n  \n}`,
      python: `def two_sum(nums, target):\n    seen = {}\n    # Loop with enumerate and check complement\n    `,
      java: `int[] twoSum(int[] nums, int target) {\n    Map<Integer, Integer> seen = new HashMap<>();\n    \n}`,
      cpp: `vector<int> twoSum(vector<int>& nums, int target) {\n    unordered_map<int, int> seen;\n    \n}`,
    },
    hint: 'For each index i, compute `diff = target - nums[i]`. Check if `diff` is already in `seen`; otherwise store `seen[nums[i]] = i`.',
    requiredPatterns: {
      javascript: [
        { pattern: /function\s+twoSum|twoSum\s*=/, label: 'Function declaration' },
        { pattern: /for\s*\(|for\s+/, label: 'Loop over nums' },
        { pattern: /target\s*-/, label: 'Complement calculation (target - x)' },
        { pattern: /return\s+/, label: 'Return indices pair' },
      ],
      python: [
        { pattern: /def\s+two_sum\s*\(/, label: 'Python function definition' },
        { pattern: /for\s+/, label: 'Iteration over nums' },
        { pattern: /target\s*-/, label: 'Complement calculation' },
        { pattern: /return\s+/, label: 'Return indices' },
      ],
      java: [
        { pattern: /int\[\]\s+twoSum\s*\(/, label: 'Method signature' },
        { pattern: /for\s*\(/, label: 'Loop over array' },
        { pattern: /target\s*-/, label: 'Complement calculation' },
        { pattern: /return\s+new\s+int\[\]|return\s+/, label: 'Return int[]' },
      ],
      cpp: [
        { pattern: /twoSum\s*\(/, label: 'Function signature' },
        { pattern: /for\s*\(/, label: 'Loop over vector' },
        { pattern: /target\s*-/, label: 'Complement calculation' },
        { pattern: /return\s+/, label: 'Return vector<int>' },
      ],
    },
    jsTestCases: [
      { args: [[2, 7, 11, 15], 9], expected: [0, 1], description: '[2,7,11,15], 9 → [0,1]' },
      { args: [[3, 2, 4], 6], expected: [1, 2], description: '[3,2,4], 6 → [1,2]' },
      { args: [[1, 2], 10], expected: [], description: '[1,2], 10 → []' },
    ],
    xp: 160,
  },
  {
    id: 'syn-max-sub',
    subjectId: 'dsa',
    title: 'Maximum Array Element',
    difficulty: 'beginner',
    description:
      'Write a function `findMax(nums)` that returns the largest number in a non-empty array of integers (including negative numbers!).',
    functionSignature: {
      javascript: 'function findMax(nums)',
      python: 'def find_max(nums):',
      java: 'int findMax(int[] nums)',
      cpp: 'int findMax(vector<int>& nums)',
    },
    starterCode: {
      javascript: `function findMax(nums) {\n  let best = nums[0];\n  \n}`,
      python: `def find_max(nums):\n    best = nums[0]\n    `,
      java: `int findMax(int[] nums) {\n    int best = nums[0];\n    \n}`,
      cpp: `int findMax(vector<int>& nums) {\n    int best = nums[0];\n    \n}`,
    },
    hint: 'Initialize `best = nums[0]` (NOT 0, so negative arrays work!), then update whenever `num > best`.',
    requiredPatterns: {
      javascript: [
        { pattern: /function\s+findMax|findMax\s*=/, label: 'Function declaration' },
        { pattern: /for\s*\(|Math\.max|reduce\s*\(/, label: 'Scan or Math.max' },
        { pattern: /return\s+/, label: 'Return max value' },
      ],
      python: [
        { pattern: /def\s+find_max\s*\(/, label: 'Python function definition' },
        { pattern: /for\s+|max\s*\(/, label: 'Loop or max()' },
        { pattern: /return\s+/, label: 'Return max value' },
      ],
      java: [
        { pattern: /int\s+findMax\s*\(/, label: 'Method signature' },
        { pattern: /for\s*\(/, label: 'Loop over array' },
        { pattern: />|Math\.max/, label: 'Comparison check' },
        { pattern: /return\s+/, label: 'Return int' },
      ],
      cpp: [
        { pattern: /int\s+findMax\s*\(/, label: 'Function signature' },
        { pattern: /for\s*\(|max_element/, label: 'Loop or max_element' },
        { pattern: /return\s+/, label: 'Return int' },
      ],
    },
    jsTestCases: [
      { args: [[3, 9, 2, 15, 4]], expected: 15, description: '[3,9,2,15,4] → 15' },
      { args: [[-10, -3, -7]], expected: -3, description: '[-10,-3,-7] → -3' },
      { args: [[42]], expected: 42, description: '[42] → 42' },
    ],
    xp: 100,
  },
];

export const PSEUDO_PROBLEMS: PseudoProblem[] = [
  {
    id: 'pseudo-bsearch',
    subjectId: 'dsa',
    title: 'Binary Search on Sorted Array',
    difficulty: 'beginner',
    description:
      'Write clean pseudocode to search for `target` in a sorted array `A` of size `n`. Return its index if found, otherwise return `-1`.',
    expectedSteps: [
      { label: 'Initialize low & high pointers', keywords: ['low', 'left', 'start', 'high', 'right', 'end', '0', 'n-1', 'n - 1'] },
      { label: 'Loop while search window is valid', keywords: ['while', 'loop', 'repeat', '<='] },
      { label: 'Compute midpoint', keywords: ['mid', 'middle', '(/ 2', '/ 2', 'floor'] },
      { label: 'Compare A[mid] with target', keywords: ['if', '==', 'equal', 'target'] },
      { label: 'Narrow search bounds (low/high update)', keywords: ['else', 'mid + 1', 'mid+1', 'mid - 1', 'mid-1'] },
      { label: 'Return index or -1 fallback', keywords: ['return', '-1', 'not found'] },
    ],
    hint: 'Start with `low = 0, high = n - 1`. Compute `mid = floor((low + high) / 2)`. Move `low = mid + 1` or `high = mid - 1` depending on comparison.',
    referencePseudo: `BEGIN BinarySearch(A, n, target)
  SET low = 0, high = n - 1
  WHILE low <= high DO
    SET mid = FLOOR((low + high) / 2)
    IF A[mid] == target THEN
      RETURN mid
    ELSE IF A[mid] < target THEN
      SET low = mid + 1
    ELSE
      SET high = mid - 1
    END IF
  END WHILE
  RETURN -1
END`,
    xp: 110,
  },
  {
    id: 'pseudo-anagram',
    subjectId: 'dsa',
    title: 'Check If Two Strings Are Anagrams',
    difficulty: 'beginner',
    description:
      'Write pseudocode to determine whether two strings `s1` and `s2` contain the exact same characters with identical frequencies.',
    expectedSteps: [
      { label: 'Check lengths differ early', keywords: ['length', 'len', '!=', 'not equal', 'false'] },
      { label: 'Initialize frequency map / counter (or sort)', keywords: ['map', 'count', 'freq', 'array', 'sort', 'hash'] },
      { label: 'Iterate over characters', keywords: ['for', 'each', 'loop', 'char'] },
      { label: 'Increment/decrement or compare frequencies', keywords: ['+', '-', 'increment', 'decrement', 'compare', '=='] },
      { label: 'Return boolean result', keywords: ['return', 'true', 'false'] },
    ],
    hint: 'Quickly reject if lengths differ. Then either count character frequencies in a map/26-slot array or sort both strings and compare.',
    referencePseudo: `BEGIN AreAnagrams(s1, s2)
  IF LENGTH(s1) != LENGTH(s2) THEN
    RETURN FALSE
  END IF
  CREATE empty map freq
  FOR each char c IN s1 DO
    freq[c] = freq[c] + 1
  END FOR
  FOR each char c IN s2 DO
    IF freq[c] == 0 THEN RETURN FALSE
    freq[c] = freq[c] - 1
  END FOR
  RETURN TRUE
END`,
    xp: 115,
  },
  {
    id: 'pseudo-bfs',
    subjectId: 'dsa',
    title: 'BFS Shortest Distance in Unweighted Graph',
    difficulty: 'intermediate',
    description:
      'Write pseudocode using a Queue to compute the shortest number of edges from `source` to every reachable node in an unweighted graph `G`.',
    expectedSteps: [
      { label: 'Initialize queue & visited / distance map', keywords: ['queue', 'visited', 'dist', 'distance', 'enqueue', 'push'] },
      { label: 'Mark source as visited with distance 0', keywords: ['source', '0', 'start'] },
      { label: 'Loop while queue is not empty', keywords: ['while', 'queue', 'empty'] },
      { label: 'Dequeue current node', keywords: ['dequeue', 'pop', 'remove', 'current'] },
      { label: 'Visit unvisited neighbors & update distance', keywords: ['neighbor', 'for', 'if', 'not visited', '+ 1', '+1'] },
      { label: 'Return distance map', keywords: ['return', 'dist', 'distance'] },
    ],
    hint: 'BFS guarantees shortest path in unweighted graphs because it visits nodes layer by layer: `dist[neighbor] = dist[curr] + 1`.',
    referencePseudo: `BEGIN ShortestDistances(G, source)
  CREATE empty Queue Q
  CREATE map dist
  SET dist[source] = 0
  ENQUEUE(Q, source)
  WHILE Q is NOT empty DO
    curr = DEQUEUE(Q)
    FOR each neighbor v IN G[curr] DO
      IF v NOT IN dist THEN
        dist[v] = dist[curr] + 1
        ENQUEUE(Q, v)
      END IF
    END FOR
  END WHILE
  RETURN dist
END`,
    xp: 160,
  },
];
