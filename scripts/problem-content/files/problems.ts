export type Sample = { input: string; expected: string }
export type Problem = { id:string; title:string; level:string; description:string; contract:string; starter:string; samples:Sample[] }
export const playground = `#include <iostream>\nusing namespace std;\n\nint main() {\n    int a, b;\n    cin >> a >> b;\n    cout << a + b << '\\n';\n    return 0;\n}\n`
export const problems: Problem[] = [
 {id:'array-sum',title:'Array sum',level:'Foundation',description:'Read an array and print the sum of all its elements.',contract:'First read n (1 to 1000), then n integers between -1000000 and 1000000. Print one integer.',starter:`#include <iostream>\nusing namespace std;\nint main() {\n    int n; cin >> n;\n    long long sum = 0;\n    // TODO: read n numbers and add them to sum\n    cout << sum << '\\n';\n}\n`,samples:[{input:'5\n1 2 3 4 5\n',expected:'15'},{input:'4\n-3 0 2 -1\n',expected:'-2'},{input:'1\n0\n',expected:'0'}]},
 {id:'binary-search',title:'Binary search',level:'Intermediate',description:'Find a target in an increasing array with distinct elements. Use binary search.',contract:'Read n (1 to 1000), then n sorted distinct integers in [-1000000, 1000000], then the target. Print its zero-based index, or -1 if absent.',starter:`#include <iostream>\n#include <vector>\nusing namespace std;\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    int target; cin >> target;\n    int answer = -1;\n    // TODO: binary search\n    cout << answer << '\\n';\n}\n`,samples:[{input:'5\n1 3 5 7 9\n7\n',expected:'3'},{input:'3\n2 4 6\n5\n',expected:'-1'},{input:'1\n8\n8\n',expected:'0'}]},
 {id:'two-sum',title:'Two sum: existence',level:'Intermediate',description:'Determine whether two distinct array elements add up to the target.',contract:'Read n (1 to 1000), then n integers in [-1000000, 1000000], then the target. Print YES or NO (uppercase).',starter:`#include <iostream>\n#include <vector>\n#include <unordered_set>\nusing namespace std;\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    int target; cin >> target;\n    bool found = false;\n    // TODO: check for two distinct elements\n    cout << (found ? "YES" : "NO") << '\\n';\n}\n`,samples:[{input:'4\n2 7 11 15\n9\n',expected:'YES'},{input:'1\n4\n8\n',expected:'NO'},{input:'2\n4 4\n8\n',expected:'YES'}]}
]
problems.push(...[
  {
    "id": "largest-element",
    "title": "Largest element",
    "level": "Foundation",
    "description": "Find the maximum value of a nonempty integer array.",
    "contract": "Read n, followed by n integers. Print the largest value. 1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "starter": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    // TODO: solve the problem.\n    return 0;\n}\n",
    "samples": [
      {
        "input": "5\n3 1 8 2 5\n",
        "expected": "8"
      },
      {
        "input": "3\n-9 -2 -7\n",
        "expected": "-2"
      },
      {
        "input": "1\n4\n",
        "expected": "4"
      }
    ]
  },
  {
    "id": "second-extrema",
    "title": "Second distinct smallest and largest",
    "level": "Intermediate",
    "description": "Find the second smallest and second largest distinct values. If fewer than two distinct values exist, print NONE.",
    "contract": "Read n, followed by n integers. Print second smallest, then second largest, or NONE. 1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "starter": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    // TODO: solve the problem.\n    return 0;\n}\n",
    "samples": [
      {
        "input": "6\n5 2 2 9 7 9\n",
        "expected": "5 7"
      },
      {
        "input": "3\n4 4 4\n",
        "expected": "NONE"
      },
      {
        "input": "2\n-5 2\n",
        "expected": "2 -5"
      }
    ]
  },
  {
    "id": "is-sorted",
    "title": "Check sorted array",
    "level": "Foundation",
    "description": "Determine whether an array is in nondecreasing order (equal neighbors are allowed).",
    "contract": "Read n, followed by n integers. Print YES if sorted, otherwise NO. 1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "starter": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    // TODO: solve the problem.\n    return 0;\n}\n",
    "samples": [
      {
        "input": "4\n1 2 2 5\n",
        "expected": "YES"
      },
      {
        "input": "4\n1 4 3 5\n",
        "expected": "NO"
      },
      {
        "input": "1\n-1\n",
        "expected": "YES"
      }
    ]
  },
  {
    "id": "remove-duplicates",
    "title": "Remove duplicates from sorted array",
    "level": "Foundation",
    "description": "Given a sorted nondecreasing array, print each distinct value once, retaining order.",
    "contract": "Read n, followed by n integers. Print the resulting integers separated by spaces. 1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000. Array is nondecreasing.",
    "starter": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    // TODO: solve the problem.\n    return 0;\n}\n",
    "samples": [
      {
        "input": "6\n1 1 2 2 2 4\n",
        "expected": "1 2 4"
      },
      {
        "input": "3\n5 5 5\n",
        "expected": "5"
      },
      {
        "input": "3\n-2 0 3\n",
        "expected": "-2 0 3"
      }
    ]
  },
  {
    "id": "rotate-left-one",
    "title": "Left rotate by one",
    "level": "Foundation",
    "description": "Move the first element to the end and shift every other element left once.",
    "contract": "Read n, followed by n integers. Print the resulting integers separated by spaces. 1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "starter": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    // TODO: solve the problem.\n    return 0;\n}\n",
    "samples": [
      {
        "input": "5\n1 2 3 4 5\n",
        "expected": "2 3 4 5 1"
      },
      {
        "input": "1\n7\n",
        "expected": "7"
      },
      {
        "input": "3\n0 -2 0\n",
        "expected": "-2 0 0"
      }
    ]
  },
  {
    "id": "move-zeroes",
    "title": "Move zeroes to end",
    "level": "Foundation",
    "description": "Move all zeroes to the end while preserving the relative order of nonzero values.",
    "contract": "Read n, followed by n integers. Print the resulting integers separated by spaces. 1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "starter": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    // TODO: solve the problem.\n    return 0;\n}\n",
    "samples": [
      {
        "input": "5\n0 1 0 3 12\n",
        "expected": "1 3 12 0 0"
      },
      {
        "input": "3\n1 2 3\n",
        "expected": "1 2 3"
      },
      {
        "input": "3\n0 0 0\n",
        "expected": "0 0 0"
      }
    ]
  },
  {
    "id": "linear-search",
    "title": "Linear search",
    "level": "Foundation",
    "description": "Check whether the target occurs anywhere in an array; input need not be sorted.",
    "contract": "Read n, followed by n integers. Then read target. Print YES if present, otherwise NO. 1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000. Target is in the same integer range.",
    "starter": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    // TODO: solve the problem.\n    return 0;\n}\n",
    "samples": [
      {
        "input": "4\n9 1 7 2\n7\n",
        "expected": "YES"
      },
      {
        "input": "3\n1 2 3\n4\n",
        "expected": "NO"
      },
      {
        "input": "1\n8\n8\n",
        "expected": "YES"
      }
    ]
  },
  {
    "id": "max-subarray",
    "title": "Maximum subarray sum",
    "level": "Intermediate",
    "description": "Find the maximum sum of a nonempty contiguous subarray.",
    "contract": "Read n, followed by n integers. Print the maximum sum. 1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "starter": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    // TODO: solve the problem.\n    return 0;\n}\n",
    "samples": [
      {
        "input": "9\n-2 1 -3 4 -1 2 1 -5 4\n",
        "expected": "6"
      },
      {
        "input": "3\n-5 -2 -8\n",
        "expected": "-2"
      },
      {
        "input": "1\n7\n",
        "expected": "7"
      }
    ]
  },
  {
    "id": "bubble-sort",
    "title": "Bubble sort",
    "level": "Foundation",
    "description": "Sort the array in nondecreasing order using bubble sort.",
    "contract": "Read n, followed by n integers. Print the resulting integers separated by spaces. 1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "starter": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    // TODO: solve the problem.\n    return 0;\n}\n",
    "samples": [
      {
        "input": "3\n4 2 3\n",
        "expected": "2 3 4"
      },
      {
        "input": "5\n3 -1 3 0 -2\n",
        "expected": "-2 -1 0 3 3"
      },
      {
        "input": "1\n8\n",
        "expected": "8"
      }
    ]
  },
  {
    "id": "selection-sort",
    "title": "Selection sort",
    "level": "Foundation",
    "description": "Sort the array in nondecreasing order using selection sort.",
    "contract": "Read n, followed by n integers. Print the resulting integers separated by spaces. 1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "starter": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    // TODO: solve the problem.\n    return 0;\n}\n",
    "samples": [
      {
        "input": "3\n4 2 3\n",
        "expected": "2 3 4"
      },
      {
        "input": "5\n3 -1 3 0 -2\n",
        "expected": "-2 -1 0 3 3"
      },
      {
        "input": "1\n8\n",
        "expected": "8"
      }
    ]
  },
  {
    "id": "insertion-sort",
    "title": "Insertion sort",
    "level": "Foundation",
    "description": "Sort the array in nondecreasing order using insertion sort.",
    "contract": "Read n, followed by n integers. Print the resulting integers separated by spaces. 1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "starter": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    // TODO: solve the problem.\n    return 0;\n}\n",
    "samples": [
      {
        "input": "3\n4 2 3\n",
        "expected": "2 3 4"
      },
      {
        "input": "5\n3 -1 3 0 -2\n",
        "expected": "-2 -1 0 3 3"
      },
      {
        "input": "1\n8\n",
        "expected": "8"
      }
    ]
  }
])
export function normalizeOutput(s:string):string {return s.trim().split(/\s+/).filter(Boolean).join(' ')}
export function matchesOutput(actual:string,expected:string):boolean {return normalizeOutput(actual)===normalizeOutput(expected)}

export type Editorial = {module:string; sourcePath:string|null; statement:string; input:string; output:string; constraints:string; prerequisites:string[]; examples:{input:string;expected:string;explanation:string}[]; hints:string[]; approaches:{name:string;idea:string;steps:string[];time:string;space:string}[]; dryRun:string[]; mistakes:string[]; solution:string; sourceCaution:string}
export const editorials: Record<string,Editorial> = {
  "array-sum": {
    "module": "arrays",
    "sourcePath": null,
    "statement": "Read an array and print the sum of all its elements.",
    "input": "Read n, followed by n integers.",
    "output": "Print one integer: the sum.",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "prerequisites": [
      "C++ input/output",
      "Loops and conditionals",
      "Arrays / vectors"
    ],
    "examples": [
      {
        "input": "5\n1 2 3 4 5\n",
        "expected": "15",
        "explanation": "1 + 2 + 3 + 4 + 5 = 15."
      },
      {
        "input": "4\n-3 0 2 -1\n",
        "expected": "-2",
        "explanation": "Negative values contribute to the total."
      },
      {
        "input": "1\n0\n",
        "expected": "0",
        "explanation": "The sole value is zero."
      }
    ],
    "hints": [
      "Keep a running total.",
      "Initialize the total to zero; add each element once."
    ],
    "approaches": [
      {
        "name": "Single pass",
        "idea": "Every input contributes exactly once.",
        "steps": [
          "Initialize sum to zero.",
          "For each value, add it to sum.",
          "Print sum."
        ],
        "time": "O(n)",
        "space": "O(1) auxiliary (stream input)"
      }
    ],
    "dryRun": [
      "sum = 0",
      "Read 1 → sum = 1",
      "Read 2 → sum = 3",
      "Read 3 → sum = 6",
      "Read 4 → sum = 10",
      "Read 5 → sum = 15"
    ],
    "mistakes": [
      "Do not initialize the total from an uninitialized variable.",
      "Use long long for larger variants."
    ],
    "solution": "#include <iostream>\nusing namespace std;\nint main(){\n    int n; cin >> n;\n    long long sum = 0;\n    for(int i=0;i<n;i++){ int x; cin >> x; sum += x; }\n    cout << sum << \"\\n\";\n}\n",
    "sourceCaution": ""
  },
  "binary-search": {
    "module": "binary-search",
    "sourcePath": "08_Binary_Search/1_binarySearch.cpp",
    "statement": "Find a target in a sorted increasing array of distinct integers. Use binary search.",
    "input": "Read n, followed by n integers. Then read target.",
    "output": "Print the zero-based index or -1 if absent.",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000. The array is strictly increasing; target is in the same integer range.",
    "prerequisites": [
      "C++ loops",
      "Arrays / vectors",
      "Comparisons"
    ],
    "examples": [
      {
        "input": "5\n1 3 5 7 9\n7\n",
        "expected": "3",
        "explanation": "7 is at index 3."
      },
      {
        "input": "3\n2 4 6\n5\n",
        "expected": "-1",
        "explanation": "5 is absent."
      },
      {
        "input": "1\n8\n8\n",
        "expected": "0",
        "explanation": "The single element matches."
      }
    ],
    "hints": [
      "Sorted order lets you eliminate half the candidates.",
      "Maintain inclusive low and high bounds."
    ],
    "approaches": [
      {
        "name": "Linear scan",
        "idea": "Check each value until the target is found.",
        "steps": [
          "Start at index 0.",
          "Return on equality; otherwise finish the scan."
        ],
        "time": "O(n)",
        "space": "O(1)"
      },
      {
        "name": "Binary search",
        "idea": "The target, if present, stays within the current interval.",
        "steps": [
          "Set low = 0 and high = n − 1.",
          "Compute mid = low + (high − low)/2.",
          "Return mid if equal. If smaller, advance low; otherwise decrease high.",
          "If low > high, return −1."
        ],
        "time": "O(log n)",
        "space": "O(1) iterative"
      }
    ],
    "dryRun": [
      "[1,3,5,7,9], target 7: low=0, high=4.",
      "mid=2 → 5 < 7, so low=3.",
      "mid=3 → 7, found."
    ],
    "mistakes": [
      "Do not use binary search on unsorted input.",
      "Use low <= high, not low < high.",
      "Recursive version requires O(log n) stack space."
    ],
    "solution": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    int target; cin >> target;\n    int lo=0, hi=n-1, ans=-1;\n    while(lo<=hi){\n        int mid=lo+(hi-lo)/2;\n        if(a[mid]==target){ans=mid; break;}\n        if(a[mid]<target) lo=mid+1; else hi=mid-1;\n    }\n    cout << ans << \"\\n\";\n    return 0;\n}\n",
    "sourceCaution": "Original file demonstrates iterative and recursive versions; the iterative midpoint can overflow on very large indices."
  },
  "two-sum": {
    "module": "arrays",
    "sourcePath": "07_Arrays/15_twoSum.cpp",
    "statement": "Determine whether two distinct positions contain values that add to the target.",
    "input": "Read n, followed by n integers. Then read target.",
    "output": "Print YES or NO (uppercase).",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000. Target is between −2,000,000 and 2,000,000.",
    "prerequisites": [
      "C++ input/output",
      "Loops and conditionals",
      "Arrays / vectors"
    ],
    "examples": [
      {
        "input": "4\n2 7 11 15\n9\n",
        "expected": "YES",
        "explanation": "2 + 7 = 9."
      },
      {
        "input": "1\n4\n8\n",
        "expected": "NO",
        "explanation": "One position cannot be used twice."
      },
      {
        "input": "2\n4 4\n8\n",
        "expected": "YES",
        "explanation": "The two fours occupy distinct positions."
      }
    ],
    "hints": [
      "Try every pair first.",
      "For each x, look for target − x among previously seen values."
    ],
    "approaches": [
      {
        "name": "Brute force",
        "idea": "Enumerate pairs i < j.",
        "steps": [
          "For each index i, inspect every later index j.",
          "Return YES on a matching sum, else NO."
        ],
        "time": "O(n²)",
        "space": "O(1)"
      },
      {
        "name": "Sorting + two pointers",
        "idea": "Sorted values allow moving one pointer based on the sum.",
        "steps": [
          "Sort a copy (or reorder the array).",
          "Start at opposite ends; increase left when sum is too small, decrease right when too large.",
          "Stop when pointers meet."
        ],
        "time": "O(n log n)",
        "space": "O(log n) typical sorting stack in place"
      },
      {
        "name": "Hash set",
        "idea": "Store previous values to look up complements.",
        "steps": [
          "Create an empty hash set.",
          "For each x, check target − x before inserting x.",
          "If found, return YES; otherwise insert and continue."
        ],
        "time": "Expected O(n), worst O(n²)",
        "space": "O(n)"
      }
    ],
    "dryRun": [
      "target=9; seen={} initially.",
      "x=2 → need 7; missing; insert 2.",
      "x=7 → need 2; present; print YES."
    ],
    "mistakes": [
      "Do not use the same index twice.",
      "Do not confuse existence with returning original indices.",
      "Hashing is expected, not guaranteed, constant-time per lookup."
    ],
    "solution": "#include <iostream>\n#include <vector>\n#include <algorithm>\n#include <unordered_set>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    int target; cin >> target;\n    unordered_set<int> seen;\n    for(int x:a){\n        if(seen.count(target-x)){ cout << \"YES\\n\"; return 0; }\n        seen.insert(x);\n    }\n    cout << \"NO\\n\";\n    return 0;\n}\n",
    "sourceCaution": "Original approaches print different outputs (indices or existence). This practice problem standardizes existence only."
  },
  "largest-element": {
    "module": "arrays",
    "sourcePath": "07_Arrays/1_largestElement.cpp",
    "statement": "Find the maximum value of a nonempty integer array.",
    "input": "Read n, followed by n integers.",
    "output": "Print the largest value.",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "prerequisites": [
      "C++ input/output",
      "Loops and conditionals",
      "Arrays / vectors"
    ],
    "examples": [
      {
        "input": "5\n3 1 8 2 5\n",
        "expected": "8",
        "explanation": "8 is greater than every other element."
      },
      {
        "input": "3\n-9 -2 -7\n",
        "expected": "-2",
        "explanation": "The greatest negative is −2."
      },
      {
        "input": "1\n4\n",
        "expected": "4",
        "explanation": "The only element is the maximum."
      }
    ],
    "hints": [
      "Sorting would put the largest at the end.",
      "Can you remember just the largest value seen so far?"
    ],
    "approaches": [
      {
        "name": "Sorting",
        "idea": "Sort the values and take the last one.",
        "steps": [
          "Sort in ascending order.",
          "Return a[n−1]."
        ],
        "time": "O(n log n)",
        "space": "O(log n) typical sorting stack"
      },
      {
        "name": "Single scan",
        "idea": "Maintain the maximum of the processed prefix.",
        "steps": [
          "Initialize best = a[0].",
          "For each remaining value, update best if larger.",
          "Print best."
        ],
        "time": "O(n)",
        "space": "O(1)"
      }
    ],
    "dryRun": [
      "[3,1,8,2,5]: best=3",
      "1 → best=3",
      "8 → best=8",
      "2,5 → best stays 8"
    ],
    "mistakes": [
      "Initializing best to 0 fails for all-negative arrays.",
      "Do not access a[0] if empty inputs are allowed."
    ],
    "solution": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    int best=a[0];\n    for(int x:a) best=max(best,x);\n    cout << best << \"\\n\";\n    return 0;\n}\n",
    "sourceCaution": "Original prints a descriptive prefix and uses a nonstandard variable-length array. Our practice output is numeric only."
  },
  "second-extrema": {
    "module": "arrays",
    "sourcePath": "07_Arrays/2_secondLargestSmallestEle.cpp",
    "statement": "Find the second smallest and second largest distinct values. If fewer than two distinct values exist, print NONE.",
    "input": "Read n, followed by n integers.",
    "output": "Print second smallest, then second largest, or NONE.",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "prerequisites": [
      "C++ input/output",
      "Loops and conditionals",
      "Arrays / vectors"
    ],
    "examples": [
      {
        "input": "6\n5 2 2 9 7 9\n",
        "expected": "5 7",
        "explanation": "Distinct sorted values: 2,5,7,9."
      },
      {
        "input": "3\n4 4 4\n",
        "expected": "NONE",
        "explanation": "Only one distinct value."
      },
      {
        "input": "2\n-5 2\n",
        "expected": "2 -5",
        "explanation": "With two distinct values, the extrema exchange roles."
      }
    ],
    "hints": [
      "Duplicates do not count as distinct ranks.",
      "Find min and max, then scan for the next distinct values."
    ],
    "approaches": [
      {
        "name": "Sort and deduplicate",
        "idea": "Adjacent equal values collapse after sorting.",
        "steps": [
          "Sort and remove duplicates.",
          "If fewer than two remain, print NONE.",
          "Otherwise take the second and penultimate distinct values."
        ],
        "time": "O(n log n)",
        "space": "O(log n) typical sorting stack"
      },
      {
        "name": "Two scans",
        "idea": "First determine the extreme values, then find their closest distinct neighbors.",
        "steps": [
          "Find minimum and maximum.",
          "If equal, no second distinct value exists.",
          "Scan to find smallest value greater than min and largest value less than max."
        ],
        "time": "O(n)",
        "space": "O(1)"
      }
    ],
    "dryRun": [
      "[5,2,2,9,7,9] → min=2, max=9.",
      "Candidates above 2: 5,9,7,9 → min=5.",
      "Candidates below 9: 5,2,2,7 → max=7."
    ],
    "mistakes": [
      "Repeated extrema are not second distinct values.",
      "Do not return sentinel values as valid answers.",
      "Handle n=1."
    ],
    "solution": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    int mn=*min_element(a.begin(),a.end()), mx=*max_element(a.begin(),a.end());\n    if(mn==mx){cout << \"NONE\\n\"; return 0;}\n    int secondMin=mx, secondMax=mn;\n    for(int x:a){ if(x>mn) secondMin=min(secondMin,x); if(x<mx) secondMax=max(secondMax,x); }\n    cout << secondMin << \" \" << secondMax << \"\\n\";\n    return 0;\n}\n",
    "sourceCaution": "Original sorting approach counts duplicates and short inputs can access invalid indices; original optimized functions can return sentinel values. This lesson explicitly requires distinct values."
  },
  "is-sorted": {
    "module": "arrays",
    "sourcePath": "07_Arrays/3_sortedArray.cpp",
    "statement": "Determine whether an array is in nondecreasing order (equal neighbors are allowed).",
    "input": "Read n, followed by n integers.",
    "output": "Print YES if sorted, otherwise NO.",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "prerequisites": [
      "C++ input/output",
      "Loops and conditionals",
      "Arrays / vectors"
    ],
    "examples": [
      {
        "input": "4\n1 2 2 5\n",
        "expected": "YES",
        "explanation": "Every adjacent pair is ordered."
      },
      {
        "input": "4\n1 4 3 5\n",
        "expected": "NO",
        "explanation": "4 > 3 breaks the ordering."
      },
      {
        "input": "1\n-1\n",
        "expected": "YES",
        "explanation": "A single element is sorted."
      }
    ],
    "hints": [
      "Look for an inversion.",
      "If every adjacent pair is ordered, the entire array is ordered."
    ],
    "approaches": [
      {
        "name": "All pairs",
        "idea": "Look for any i < j with a[i] > a[j].",
        "steps": [
          "Enumerate all pairs.",
          "Return NO on an inversion."
        ],
        "time": "O(n²)",
        "space": "O(1)"
      },
      {
        "name": "Adjacent scan",
        "idea": "Nondecreasing order is transitive.",
        "steps": [
          "For i from 1, compare a[i−1] and a[i].",
          "If a[i] < a[i−1], print NO and stop.",
          "Otherwise print YES after the loop."
        ],
        "time": "O(n)",
        "space": "O(1)"
      }
    ],
    "dryRun": [
      "[1,4,3,5]: 1≤4 → continue.",
      "4>3 → NO, no further comparisons."
    ],
    "mistakes": [
      "Use <, not <=, to detect a descending pair.",
      "Start at index 1."
    ],
    "solution": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    for(int i=1;i<n;i++){ if(a[i]<a[i-1]){ cout << \"NO\\n\"; return 0; } }\n    cout << \"YES\\n\";\n    return 0;\n}\n",
    "sourceCaution": "Original prints two labeled approach results; our exercise expects one YES/NO."
  },
  "remove-duplicates": {
    "module": "arrays",
    "sourcePath": "07_Arrays/4_removeDup.cpp",
    "statement": "Given a sorted nondecreasing array, print each distinct value once, retaining order.",
    "input": "Read n, followed by n integers.",
    "output": "Print the resulting integers separated by spaces.",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000. Array is nondecreasing.",
    "prerequisites": [
      "C++ input/output",
      "Loops and conditionals",
      "Arrays / vectors"
    ],
    "examples": [
      {
        "input": "6\n1 1 2 2 2 4\n",
        "expected": "1 2 4",
        "explanation": "Repeated runs become one value each."
      },
      {
        "input": "3\n5 5 5\n",
        "expected": "5",
        "explanation": "All values equal."
      },
      {
        "input": "3\n-2 0 3\n",
        "expected": "-2 0 3",
        "explanation": "Already distinct."
      }
    ],
    "hints": [
      "Sorted duplicates occur next to each other.",
      "Keep a write index for the next unique value."
    ],
    "approaches": [
      {
        "name": "Set",
        "idea": "Insert all elements into an ordered set and print it.",
        "steps": [
          "Insert each x.",
          "Print set entries in ascending order."
        ],
        "time": "O(n log n)",
        "space": "O(n)"
      },
      {
        "name": "Two pointers",
        "idea": "Maintain a unique prefix inside the input array.",
        "steps": [
          "Start write=1.",
          "For each read index from 1, compare with a[write−1].",
          "If different, assign a[write]=a[read] and increment write.",
          "Print first write elements."
        ],
        "time": "O(n)",
        "space": "O(1)"
      }
    ],
    "dryRun": [
      "[1,1,2,2,2,4], write=1.",
      "read=1: 1 matches, skip.",
      "read=2: 2 differs → a[1]=2, write=2.",
      "Skip repeated 2; then store 4 at index 2.",
      "Unique prefix: [1,2,4]."
    ],
    "mistakes": [
      "Input must be sorted for this approach.",
      "Print only the valid prefix, not the entire modified array."
    ],
    "solution": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    int write=1;\n    for(int i=1;i<n;i++) if(a[i]!=a[write-1]) a[write++]=a[i];\n    for(int i=0;i<write;i++) cout << a[i] << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
    "sourceCaution": "Original compares an ordered set and an in-place approach, with two outputs. This exercise expects the unique sequence only."
  },
  "rotate-left-one": {
    "module": "arrays",
    "sourcePath": "07_Arrays/5_leftRotatebyOne.cpp",
    "statement": "Move the first element to the end and shift every other element left once.",
    "input": "Read n, followed by n integers.",
    "output": "Print the resulting integers separated by spaces.",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "prerequisites": [
      "C++ input/output",
      "Loops and conditionals",
      "Arrays / vectors"
    ],
    "examples": [
      {
        "input": "5\n1 2 3 4 5\n",
        "expected": "2 3 4 5 1",
        "explanation": "First value moves to the last position."
      },
      {
        "input": "1\n7\n",
        "expected": "7",
        "explanation": "A single value remains unchanged."
      },
      {
        "input": "3\n0 -2 0\n",
        "expected": "-2 0 0",
        "explanation": "All positions rotate regardless of value."
      }
    ],
    "hints": [
      "Save the first value before overwriting it.",
      "Shift from index 1 through n−1."
    ],
    "approaches": [
      {
        "name": "Temporary array",
        "idea": "Copy the shifted elements into a new array.",
        "steps": [
          "Copy a[i] into b[i−1] for i=1..n−1.",
          "Put a[0] at b[n−1]."
        ],
        "time": "O(n)",
        "space": "O(n)"
      },
      {
        "name": "In-place shift",
        "idea": "One saved element is sufficient.",
        "steps": [
          "Store first=a[0].",
          "Shift each next element one position left.",
          "Assign a[n−1]=first."
        ],
        "time": "O(n)",
        "space": "O(1)"
      }
    ],
    "dryRun": [
      "[1,2,3,4,5], first=1.",
      "Shift → [2,3,4,5,5].",
      "Set final position to 1 → [2,3,4,5,1]."
    ],
    "mistakes": [
      "Do not read a[n].",
      "Save the first element before shifting."
    ],
    "solution": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    int first=a[0];\n    for(int i=1;i<n;i++) a[i-1]=a[i];\n    a[n-1]=first;\n    for(int x:a) cout << x << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
    "sourceCaution": "Original brute-force loop reads a[n] out of bounds. The in-place approach avoids that error."
  },
  "move-zeroes": {
    "module": "arrays",
    "sourcePath": "07_Arrays/7_movesZeroesToEnd.cpp",
    "statement": "Move all zeroes to the end while preserving the relative order of nonzero values.",
    "input": "Read n, followed by n integers.",
    "output": "Print the resulting integers separated by spaces.",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "prerequisites": [
      "C++ input/output",
      "Loops and conditionals",
      "Arrays / vectors"
    ],
    "examples": [
      {
        "input": "5\n0 1 0 3 12\n",
        "expected": "1 3 12 0 0",
        "explanation": "Nonzero order remains 1,3,12."
      },
      {
        "input": "3\n1 2 3\n",
        "expected": "1 2 3",
        "explanation": "No zeroes: unchanged."
      },
      {
        "input": "3\n0 0 0\n",
        "expected": "0 0 0",
        "explanation": "All zeroes: unchanged."
      }
    ],
    "hints": [
      "Compact nonzero values into a prefix.",
      "Fill the remaining positions with zero."
    ],
    "approaches": [
      {
        "name": "Temporary vector",
        "idea": "Collect nonzero elements, then append zeroes.",
        "steps": [
          "Read all nonzero values into a vector.",
          "Append enough zeroes to reach n."
        ],
        "time": "O(n)",
        "space": "O(n)"
      },
      {
        "name": "In-place compaction",
        "idea": "Write each nonzero to the next free prefix slot.",
        "steps": [
          "Set write=0.",
          "For each x, if nonzero, assign a[write++] = x.",
          "Fill remaining positions with zero."
        ],
        "time": "O(n)",
        "space": "O(1)"
      }
    ],
    "dryRun": [
      "[0,1,0,3,12], write=0.",
      "1 → write to index 0; write=1.",
      "3 → index 1; 12 → index 2.",
      "Fill indices 3 and 4 with zero."
    ],
    "mistakes": [
      "Preserve nonzero order.",
      "Handle arrays with no zeroes; avoid negative indices."
    ],
    "solution": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    int write=0;\n    for(int x:a) if(x!=0) a[write++]=x;\n    while(write<n) a[write++]=0;\n    for(int x:a) cout << x << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
    "sourceCaution": "Original two-pointer approach can access a[-1] when no zero exists; it also passes its vector by value. This corrected practice solution uses in-place compaction."
  },
  "linear-search": {
    "module": "arrays",
    "sourcePath": "07_Arrays/8_linearSearch.cpp",
    "statement": "Check whether the target occurs anywhere in an array; input need not be sorted.",
    "input": "Read n, followed by n integers. Then read target.",
    "output": "Print YES if present, otherwise NO.",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000. Target is in the same integer range.",
    "prerequisites": [
      "C++ input/output",
      "Loops and conditionals",
      "Arrays / vectors"
    ],
    "examples": [
      {
        "input": "4\n9 1 7 2\n7\n",
        "expected": "YES",
        "explanation": "The match occurs at index 2, not the first position."
      },
      {
        "input": "3\n1 2 3\n4\n",
        "expected": "NO",
        "explanation": "All three values differ."
      },
      {
        "input": "1\n8\n8\n",
        "expected": "YES",
        "explanation": "First value matches."
      }
    ],
    "hints": [
      "Inspect each value.",
      "Return NO only after the entire loop finishes."
    ],
    "approaches": [
      {
        "name": "Linear scan",
        "idea": "Test every value until a match is found.",
        "steps": [
          "Read target.",
          "Loop over all elements; if equal, print YES and return.",
          "After the loop, print NO."
        ],
        "time": "Worst O(n), best O(1) search",
        "space": "O(1)"
      }
    ],
    "dryRun": [
      "target=7; array [9,1,7,2].",
      "9 ≠ 7; continue.",
      "1 ≠ 7; continue.",
      "7 = 7; print YES."
    ],
    "mistakes": [
      "Returning false inside the loop after the first mismatch is incorrect.",
      "Do not assume sorted order."
    ],
    "solution": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    int target; cin >> target;\n    for(int x:a) if(x==target){cout << \"YES\\n\"; return 0;}\n    cout << \"NO\\n\";\n    return 0;\n}\n",
    "sourceCaution": "Original returns false inside the first iteration, incorrectly rejecting later matches. The exercise corrects that behavior."
  },
  "max-subarray": {
    "module": "arrays",
    "sourcePath": "07_Arrays/18_maximumSubarraySum.cpp",
    "statement": "Find the maximum sum of a nonempty contiguous subarray.",
    "input": "Read n, followed by n integers.",
    "output": "Print the maximum sum.",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "prerequisites": [
      "C++ input/output",
      "Loops and conditionals",
      "Arrays / vectors"
    ],
    "examples": [
      {
        "input": "9\n-2 1 -3 4 -1 2 1 -5 4\n",
        "expected": "6",
        "explanation": "The subarray [4,-1,2,1] sums to 6."
      },
      {
        "input": "3\n-5 -2 -8\n",
        "expected": "-2",
        "explanation": "Choose the single value −2, not an empty subarray."
      },
      {
        "input": "1\n7\n",
        "expected": "7",
        "explanation": "Only one possible subarray."
      }
    ],
    "hints": [
      "For each start and end, compute a sum.",
      "If a previous prefix harms the current sum, start a new subarray."
    ],
    "approaches": [
      {
        "name": "Brute force",
        "idea": "Enumerate every interval and sum it from scratch.",
        "steps": [
          "Loop over start and end.",
          "Use a third loop to compute interval sum."
        ],
        "time": "O(n³)",
        "space": "O(1)"
      },
      {
        "name": "Incremental sums",
        "idea": "Extend each fixed start without recomputing sums.",
        "steps": [
          "For each start, set sum=0.",
          "Extend end and add the next element.",
          "Update maximum each time."
        ],
        "time": "O(n²)",
        "space": "O(1)"
      },
      {
        "name": "Kadane’s algorithm",
        "idea": "Maintain the best nonempty subarray ending at each index.",
        "steps": [
          "Initialize current=best=a[0].",
          "For each next x, current=max(x,current+x).",
          "Update best=max(best,current)."
        ],
        "time": "O(n)",
        "space": "O(1)"
      }
    ],
    "dryRun": [
      "For [−2,1,−3,4,−1,2,1,−5,4], start current=best=−2.",
      "Current sums: −2, 1, −2, 4, 3, 5, 6, 1, 5.",
      "Best observed = 6."
    ],
    "mistakes": [
      "Initializing best=0 fails for all-negative arrays.",
      "A subarray must be contiguous.",
      "Use a wide sum type."
    ],
    "solution": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    long long current=a[0], best=current;\n    for(int i=1;i<n;i++){ current=max((long long)a[i],current+a[i]); best=max(best,current); }\n    cout << best << \"\\n\";\n    return 0;\n}\n",
    "sourceCaution": "Original uses int sums; a wider type helps for larger constraints. All three original approaches are represented conceptually."
  },
  "bubble-sort": {
    "module": "sorting",
    "sourcePath": "06_Sorting/2_bubble.cpp",
    "statement": "Sort the array in nondecreasing order using bubble sort.",
    "input": "Read n, followed by n integers.",
    "output": "Print the resulting integers separated by spaces.",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "prerequisites": [
      "C++ loops",
      "Arrays / vectors",
      "Comparisons"
    ],
    "examples": [
      {
        "input": "3\n4 2 3\n",
        "expected": "2 3 4",
        "explanation": "All values are arranged ascending."
      },
      {
        "input": "5\n3 -1 3 0 -2\n",
        "expected": "-2 -1 0 3 3",
        "explanation": "Negative values and duplicate values are retained."
      },
      {
        "input": "1\n8\n",
        "expected": "8",
        "explanation": "One element is already sorted."
      }
    ],
    "hints": [
      "Think about the invariant after each outer iteration.",
      "Swap adjacent inverted pairs; each pass fixes the largest remaining element."
    ],
    "approaches": [
      {
        "name": "Bubble sort",
        "idea": "Swap adjacent inverted pairs; each pass fixes the largest remaining element.",
        "steps": [
          "For end from n−1 down to 1, compare neighbors up to end.",
          "Swap when left > right.",
          "Stop if an entire pass has no swaps."
        ],
        "time": "O(n) best, O(n²) average/worst",
        "space": "O(1) auxiliary"
      }
    ],
    "dryRun": [
      "[4,2,3] → compare 4,2 → [2,4,3].",
      "Compare 4,3 → [2,3,4].",
      "Next pass has no swaps; stop."
    ],
    "mistakes": [
      "Avoid reading beyond array boundaries.",
      "Keep equal values; sorting does not remove duplicates.",
      "Do not use library sort when practicing this algorithm."
    ],
    "solution": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    for(int end=n-1;end>0;end--){\n        bool changed=false;\n        for(int j=0;j<end;j++) if(a[j]>a[j+1]){swap(a[j],a[j+1]);changed=true;}\n        if(!changed) break;\n    }\n    for(int x:a) cout << x << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
    "sourceCaution": "Original prints a swap flag per pass and uses a variable-length array."
  },
  "selection-sort": {
    "module": "sorting",
    "sourcePath": "06_Sorting/1_selection.cpp",
    "statement": "Sort the array in nondecreasing order using selection sort.",
    "input": "Read n, followed by n integers.",
    "output": "Print the resulting integers separated by spaces.",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "prerequisites": [
      "C++ loops",
      "Arrays / vectors",
      "Comparisons"
    ],
    "examples": [
      {
        "input": "3\n4 2 3\n",
        "expected": "2 3 4",
        "explanation": "All values are arranged ascending."
      },
      {
        "input": "5\n3 -1 3 0 -2\n",
        "expected": "-2 -1 0 3 3",
        "explanation": "Negative values and duplicate values are retained."
      },
      {
        "input": "1\n8\n",
        "expected": "8",
        "explanation": "One element is already sorted."
      }
    ],
    "hints": [
      "Think about the invariant after each outer iteration.",
      "Choose the smallest value in the unsorted suffix and place it at the start of that suffix."
    ],
    "approaches": [
      {
        "name": "Selection sort",
        "idea": "Choose the smallest value in the unsorted suffix and place it at the start of that suffix.",
        "steps": [
          "For i from 0 to n−2, let minIndex=i.",
          "Scan j=i+1..n−1 for a smaller value.",
          "Swap a[i] and a[minIndex]."
        ],
        "time": "O(n²) all cases",
        "space": "O(1) auxiliary"
      }
    ],
    "dryRun": [
      "[4,2,3]: smallest is 2 at index 1.",
      "Swap → [2,4,3].",
      "Smallest in suffix is 3; swap → [2,3,4]."
    ],
    "mistakes": [
      "Avoid reading beyond array boundaries.",
      "Keep equal values; sorting does not remove duplicates.",
      "Do not use library sort when practicing this algorithm."
    ],
    "solution": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    for(int i=0;i<n-1;i++){\n        int smallest=i;\n        for(int j=i+1;j<n;j++) if(a[j]<a[smallest]) smallest=j;\n        if(smallest!=i) swap(a[i],a[smallest]);\n    }\n    for(int x:a) cout << x << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
    "sourceCaution": "Original has the same selection strategy; practice uses standard vector storage."
  },
  "insertion-sort": {
    "module": "sorting",
    "sourcePath": "06_Sorting/3_insertion.cpp",
    "statement": "Sort the array in nondecreasing order using insertion sort.",
    "input": "Read n, followed by n integers.",
    "output": "Print the resulting integers separated by spaces.",
    "constraints": "1 ≤ n ≤ 1000; each integer is between −1,000,000 and 1,000,000.",
    "prerequisites": [
      "C++ loops",
      "Arrays / vectors",
      "Comparisons"
    ],
    "examples": [
      {
        "input": "3\n4 2 3\n",
        "expected": "2 3 4",
        "explanation": "All values are arranged ascending."
      },
      {
        "input": "5\n3 -1 3 0 -2\n",
        "expected": "-2 -1 0 3 3",
        "explanation": "Negative values and duplicate values are retained."
      },
      {
        "input": "1\n8\n",
        "expected": "8",
        "explanation": "One element is already sorted."
      }
    ],
    "hints": [
      "Think about the invariant after each outer iteration.",
      "Grow a sorted prefix by inserting each next value into its proper position."
    ],
    "approaches": [
      {
        "name": "Insertion sort",
        "idea": "Grow a sorted prefix by inserting each next value into its proper position.",
        "steps": [
          "For i from 1 to n−1, save a[i] as key.",
          "Shift larger prefix values right until insertion position is found.",
          "Write key at that position."
        ],
        "time": "O(n) best, O(n²) average/worst",
        "space": "O(1) auxiliary"
      }
    ],
    "dryRun": [
      "[4,2,3]: key=2, shift 4, insert → [2,4,3].",
      "key=3, shift 4, insert → [2,3,4]."
    ],
    "mistakes": [
      "Avoid reading beyond array boundaries.",
      "Keep equal values; sorting does not remove duplicates.",
      "Do not use library sort when practicing this algorithm."
    ],
    "solution": "#include <iostream>\n#include <vector>\n#include <algorithm>\nusing namespace std;\n\nint main() {\n    int n; cin >> n;\n    vector<int> a(n);\n    for (int &x : a) cin >> x;\n    for(int i=1;i<n;i++){\n        int key=a[i], j=i-1;\n        while(j>=0 && a[j]>key){ a[j+1]=a[j]; j--; }\n        a[j+1]=key;\n    }\n    for(int x:a) cout << x << \" \";\n    cout << \"\\n\";\n    return 0;\n}\n",
    "sourceCaution": "Original uses adjacent swaps; the editorial uses shifts, which preserve the same sorted-prefix invariant."
  }
}
export function problemForSource(path:string){return problems.find(p=>editorials[p.id]?.sourcePath===path)}
