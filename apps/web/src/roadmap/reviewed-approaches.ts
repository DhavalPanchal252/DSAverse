/* Manually reviewed, pinned original function mappings. Complexity describes the actual implementation. */
import type { ReviewedApproach } from "./approach-model"
export const reviewedApproaches: Record<string, ReviewedApproach[]> = {
  "two-sum": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — all pairs",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 18,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Try every distinct index pair.",
      "timeWhy": "At most n(n−1)/2 pair checks.",
      "spaceWhy": "Only loop indices and a sum.",
      "note": "Prints mixed-case yes/no, unlike the practice contract.",
      "editorialIndex": 0,
      "steps": [
        "For each i, visit indices j greater than i.",
        "Compare a[i]+a[j] with k; return on a match.",
        "After all pairs, print the negative verdict."
      ]
    },
    {
      "id": "source-better",
      "name": "Better — hash map",
      "sourceName": "better",
      "start": 20,
      "end": 38,
      "time": "O(n) average; O(n²) worst",
      "space": "O(n)",
      "idea": "Look for the complement among earlier elements.",
      "timeWhy": "n lookups and insertions; each expected O(1), worst O(n).",
      "spaceWhy": "Up to n distinct keys with indices.",
      "note": "Prints indices as well as the verdict; not the same output as the practice task.",
      "editorialIndex": 2,
      "steps": [
        "Initialize an empty map from values to indices.",
        "For each value x, check whether k−x already has an index.",
        "On success print the previous and current indices; otherwise store x and continue."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal (source name) — sorting + two pointers",
      "sourceName": "optimal",
      "start": 40,
      "end": 62,
      "time": "O(n log n)",
      "space": "O(log n) typical sort stack",
      "idea": "Sort then move the left or right pointer based on the sum.",
      "timeWhy": "Sorting dominates the linear two-pointer scan.",
      "spaceWhy": "Pointers are constant; typical std::sort uses logarithmic stack.",
      "note": "Mutates the input. The hash-map method is faster on average but uses more memory.",
      "editorialIndex": 1,
      "steps": [
        "Sort the original vector in place.",
        "Start i and j at opposite ends.",
        "Move i for a small sum, j for a large sum; stop on equality."
      ]
    }
  ],
  "max-subarray": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — enumerate and sum",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 20,
      "time": "O(n³)",
      "space": "O(1)",
      "idea": "Enumerate start, end, and every element of the interval.",
      "timeWhy": "The total number of elements summed across all intervals is Θ(n³).",
      "spaceWhy": "Three loop indices and scalar totals.",
      "note": "Uses int sums; check bounds.",
      "editorialIndex": 0,
      "steps": [
        "Fix a start i and end j.",
        "Recompute the sum of all elements i through j.",
        "Update the largest sum over all intervals."
      ]
    },
    {
      "id": "source-better",
      "name": "Better — incremental sums",
      "sourceName": "better",
      "start": 22,
      "end": 32,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Extend each fixed-start interval and reuse its sum.",
      "timeWhy": "n(n+1)/2 extensions, constant work each.",
      "spaceWhy": "Only scalar totals and indices.",
      "note": "Uses int sums; check bounds.",
      "editorialIndex": 1,
      "steps": [
        "Fix a start index and reset sum to zero.",
        "Extend the right endpoint by one and add its value.",
        "Update the maximum after each extension."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — Kadane’s algorithm",
      "sourceName": "optimal",
      "start": 35,
      "end": 50,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Keep the best ending sum; drop a negative prefix after updating the global best.",
      "timeWhy": "One pass, constant work per element.",
      "spaceWhy": "Running sum and maximum only.",
      "note": "Updates maximum before resetting, so all-negative input works; uses int sums.",
      "editorialIndex": 2,
      "steps": [
        "Start running sum at zero and maximum at INT_MIN.",
        "Add each value and update the maximum.",
        "Reset a negative running sum to zero before continuing."
      ]
    }
  ],
  "is-sorted": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — all pairs",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 13,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Check every earlier/later pair for an inversion.",
      "timeWhy": "At most n(n−1)/2 comparisons.",
      "spaceWhy": "Two indices.",
      "note": "",
      "editorialIndex": 0,
      "steps": [
        "For every i, check all j>i.",
        "Return false if a[j]<a[i].",
        "Return true if no inversion was found."
      ]
    },
    {
      "id": "source-optimalapp",
      "name": "Optimal — adjacent pairs",
      "sourceName": "optimalApp",
      "start": 16,
      "end": 22,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "A nondecreasing array has no adjacent descent.",
      "timeWhy": "At most n−1 comparisons.",
      "spaceWhy": "Only the loop index and temporary comparison state; no copied array.",
      "note": "",
      "editorialIndex": 1,
      "steps": [
        "Start at index 1.",
        "Compare each value with its previous neighbor.",
        "Return false on a descent, otherwise true after the scan."
      ]
    }
  ],
  "remove-duplicates": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — ordered set",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 18,
      "time": "O(n log n)",
      "space": "O(n)",
      "idea": "Insert values in an ordered set and print distinct values.",
      "timeWhy": "At most n logarithmic tree insertions plus a linear traversal.",
      "spaceWhy": "At most n distinct tree nodes.",
      "note": "",
      "editorialIndex": 0,
      "steps": [
        "Insert every value into a std::set.",
        "Iterate the set in ascending order."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — two pointers",
      "sourceName": "optimal",
      "start": 20,
      "end": 35,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Write each new value immediately after the last unique value.",
      "timeWhy": "Scan n elements and print at most n distinct values.",
      "spaceWhy": "Two indices; input is modified.",
      "note": "Requires a nonempty sorted array.",
      "editorialIndex": 1,
      "steps": [
        "Track i as the last distinct index.",
        "Advance j; if a[j] differs from a[i], increment i and overwrite a[i].",
        "Print indices 0 through i."
      ]
    }
  ],
  "rotate-left-one": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — temporary array (source attempt)",
      "sourceName": "bruteForce",
      "start": 8,
      "end": 23,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Copy shifted values into a temporary array.",
      "timeWhy": "Two linear scans.",
      "spaceWhy": "Temporary array of length n.",
      "note": "Original has an out-of-bounds read at a[n] (i <= n), and uses a nonstandard variable-length array. Study the idea; use the practice reference for valid code.",
      "editorialIndex": 0,
      "steps": [
        "Allocate a temporary array of size n.",
        "Attempt to copy indices 1 through n into shifted positions.",
        "Overwrite the final cell with a[0], then print."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — in-place shift",
      "sourceName": "optimal",
      "start": 29,
      "end": 42,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Save the first element, shift left and restore the saved value at the end.",
      "timeWhy": "Shift n−1 values and print n values.",
      "spaceWhy": "One saved element and indices.",
      "note": "Requires nonempty input.",
      "editorialIndex": 1,
      "steps": [
        "Save the first value.",
        "For i from 1 to n−1, assign a[i−1]=a[i].",
        "Place the saved first value at the last index and print."
      ]
    }
  ],
  "move-zeroes": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — temporary vector",
      "sourceName": "bruteForce",
      "start": 10,
      "end": 38,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Collect nonzero values and append zeros in the copied array.",
      "timeWhy": "All loops together perform O(n) work.",
      "spaceWhy": "Temporary vector plus the by-value input copy.",
      "note": "",
      "editorialIndex": 0,
      "steps": [
        "Copy nonzero elements into temp.",
        "Write the temp values to the beginning of the by-value vector.",
        "Set remaining entries to zero and print."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Two pointers — source attempt",
      "sourceName": "optimal",
      "start": 45,
      "end": 71,
      "time": "O(n)",
      "space": "O(n) including input copy",
      "idea": "Swap each nonzero into the earliest zero position.",
      "timeWhy": "Linear scans and constant work per swap.",
      "spaceWhy": "The algorithm uses O(1) additional variables, but the function takes the vector by value, so the actual call copies O(n) elements.",
      "note": "If there is no zero, j remains −1 and the swap accesses a[-1]. Use the corrected practice reference.",
      "editorialIndex": 1,
      "steps": [
        "Find the first zero and store its position in j.",
        "From j+1 onward, swap each nonzero with the entry at j and increment j.",
        "Print the modified local vector."
      ]
    }
  ],
  "arrays-missing-number": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — scan for each value",
      "sourceName": "bruteforce",
      "start": 4,
      "end": 19,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "For each candidate 1…n, scan the n−1 input values.",
      "timeWhy": "n scans of up to n−1 elements.",
      "spaceWhy": "Loop indices and a flag.",
      "note": "",
      "steps": [
        "Try every integer from 1 through n.",
        "Search the n−1 input elements.",
        "Print the candidate never found."
      ]
    },
    {
      "id": "source-better",
      "name": "Better — ordered map",
      "sourceName": "better",
      "start": 21,
      "end": 33,
      "time": "O(n log n)",
      "space": "O(n)",
      "idea": "Store membership in a tree map, then check all candidate values.",
      "timeWhy": "The actual std::map has logarithmic operations, not constant-time hashing.",
      "spaceWhy": "Up to n keys; operator[] inserts an absent key.",
      "note": "",
      "steps": [
        "Mark each input in an ordered map.",
        "Query each integer 1 through n using operator[].",
        "Print the integer with a zero entry."
      ]
    },
    {
      "id": "source-optimal1",
      "name": "Arithmetic sum — overflow caution",
      "sourceName": "optimal1",
      "start": 35,
      "end": 43,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Subtract actual sum from n(n+1)/2.",
      "timeWhy": "One pass over input.",
      "spaceWhy": "Two accumulated sums and a loop index; no additional container.",
      "note": "The computed sums use int, including n*(n+1) before division; the lesson allows n up to 100000. Use 64-bit operands/sums or the XOR method.",
      "steps": [
        "Compute the sum of the first n integers.",
        "Accumulate the n−1 actual values.",
        "Subtract actual from expected."
      ]
    },
    {
      "id": "source-optimal2",
      "name": "Optimal — XOR",
      "sourceName": "optimal2",
      "start": 45,
      "end": 57,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "XOR expected and actual values; identical pairs cancel.",
      "timeWhy": "One pass with two XOR updates each time.",
      "spaceWhy": "Two XOR accumulators.",
      "note": "Assumes distinct values from 1…n.",
      "editorialIndex": 0,
      "steps": [
        "XOR the actual elements into xor2 and integers 1 through n−1 into xor1.",
        "XOR n into xor1.",
        "Return xor1 XOR xor2."
      ]
    }
  ],
  "arrays-single-number": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — frequency scan",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 21,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Count each element by scanning every value.",
      "timeWhy": "n inner scans of n values.",
      "spaceWhy": "Scalar counters.",
      "note": "",
      "steps": [
        "For each input value, reset a counter.",
        "Scan the full array to count copies.",
        "Print the value whose counter is one."
      ]
    },
    {
      "id": "source-better",
      "name": "Better — hash frequencies",
      "sourceName": "better",
      "start": 23,
      "end": 36,
      "time": "O(n) average; O(n²) worst",
      "space": "O(k), k distinct values",
      "idea": "Build a frequency map and print the element that occurs once.",
      "timeWhy": "Two passes with average constant-time hash operations, worst linear per operation.",
      "spaceWhy": "One map entry per distinct key.",
      "note": "",
      "steps": [
        "Count occurrences with an unordered_map.",
        "Scan input again and print a value with frequency one."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — XOR",
      "sourceName": "optimal",
      "start": 39,
      "end": 46,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "XOR all values so paired values cancel.",
      "timeWhy": "One XOR per element.",
      "spaceWhy": "One accumulator.",
      "note": "Requires every other value to appear exactly twice.",
      "editorialIndex": 0,
      "steps": [
        "Initialize the XOR accumulator to zero.",
        "XOR every element into it.",
        "Print the sole surviving value."
      ]
    }
  ],
  "arrays-stock-profit": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — all buy/sell pairs",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 18,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Check each buy day against all later sell days.",
      "timeWhy": "At most n(n−1)/2 pairs.",
      "spaceWhy": "Scalar best profit and prices.",
      "note": "",
      "steps": [
        "Choose each buy day i.",
        "Try each later sell day j and compute price[j]−price[i].",
        "Keep the greatest nonnegative difference."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — one-pass minimum",
      "sourceName": "optimal",
      "start": 20,
      "end": 31,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Track cheapest price so far and best possible profit.",
      "timeWhy": "One constant-time update per price.",
      "spaceWhy": "Two scalar variables.",
      "note": "",
      "editorialIndex": 0,
      "steps": [
        "Initialize min_price to INT_MAX and max_profit to zero.",
        "For every price update the minimum so far.",
        "Update profit using the current price minus that minimum."
      ]
    }
  ],
  "arrays-sort-colors": [
    {
      "id": "source-better",
      "name": "Better — counting",
      "sourceName": "better",
      "start": 5,
      "end": 30,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Count 0s, 1s and 2s, then overwrite their segments.",
      "timeWhy": "Counting, rewriting and printing are each linear.",
      "spaceWhy": "Three counters and indices.",
      "note": "Only inputs 0, 1 and 2 are valid.",
      "steps": [
        "Count zeros, ones and twos.",
        "Overwrite the first zero-count positions, next one-count positions and remaining positions.",
        "Print the array."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — Dutch national flag",
      "sourceName": "optimal",
      "start": 33,
      "end": 57,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Partition with low, mid and high boundaries.",
      "timeWhy": "Each step shrinks the unknown interval by one.",
      "spaceWhy": "Three pointers.",
      "note": "Only inputs 0, 1 and 2 are valid.",
      "editorialIndex": 0,
      "steps": [
        "Track low, mid and high boundaries.",
        "Move zeros left and ones past mid.",
        "Swap twos to high without advancing mid; finish when mid>high."
      ]
    }
  ],
  "dp-fibonacci": [
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "fibo",
      "start": 28,
      "end": 33,
      "idea": "Cache the result of F(i), Fibonacci number at index i so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: F(0)=0, F(1)=1.",
        "For an uncached state apply: F(i)=F(i−1)+F(i−2).",
        "Store the returned value, then read F(n)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n), with an additional O(n) recursion stack.",
      "note": "Signed int overflows beyond F(46).",
      "editorialIndex": 1,
      "helpers": [
        {
          "name": "memoization",
          "start": 17,
          "end": 26
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Tabulation — incorrect original attempt",
      "sourceName": "tabulation",
      "start": 37,
      "end": 48,
      "idea": "Inspect the original incorrect tabulation and compare it with the working reference recurrence.",
      "steps": [
        "The intended base values are F(0)=0 and F(1)=1; the original leaves them unset at −1.",
        "The loop writes dp[n] instead of dp[i], so intermediate states are never correctly filled.",
        "For n=2 it returns −2 instead of 1; use the independent reference tabulation."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "The incorrect loop and vector initialization still take O(n); this is a cost bound, not a correctness claim.",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n); no recursion stack.",
      "note": "The original is incorrect: it never initializes dp[0], dp[1] and writes dp[n] instead of dp[i]. Signed int overflows beyond F(46).",
      "relatedOnly": true
    },
    {
      "id": "source-spaceoptimized",
      "name": "Rolling scalar DP",
      "sourceName": "spaceOptimized",
      "start": 52,
      "end": 67,
      "idea": "Reduce stored states for F(i), Fibonacci number at index i without changing the recurrence.",
      "steps": [
        "Initialize retained base values: F(0)=0, F(1)=1.",
        "Apply F(i)=F(i−1)+F(i−2). Read both previous values before shifting the rolling scalars.",
        "Return F(n) after the last layer."
      ],
      "time": "O(n)",
      "space": "O(1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n).",
      "spaceWhy": "A fixed number of scalar variables. Total auxiliary space is O(1).",
      "note": "Signed int overflows beyond F(46). The initial two rolling values are F(1) and F(0).",
      "editorialIndex": 3
    }
  ],
  "dp-climbing-stairs": [
    {
      "id": "source-solve",
      "name": "Top-down memoization",
      "sourceName": "solve",
      "start": 18,
      "end": 28,
      "idea": "Cache the result of ways(i), number of step sequences to reach i so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: ways(0)=ways(1)=1.",
        "For an uncached state apply: ways(i)=ways(i−1)+ways(i−2).",
        "Store the returned value, then read ways(n)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n), with an additional O(n) recursion stack.",
      "note": "The memo function needs a caller-initialized −1 cache. Signed int overflows for n≥46.",
      "editorialIndex": 1
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 34,
      "end": 47,
      "idea": "Compute ways(i), number of step sequences to reach i in dependency order using a full table.",
      "steps": [
        "Initialize base entries: ways(0)=ways(1)=1.",
        "Fill in this order: Increasing stair index. Apply ways(i)=ways(i−1)+ways(i−2).",
        "Read the result: ways(n)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n); no recursion stack.",
      "note": "Signed int overflows for n≥46.",
      "editorialIndex": 2
    },
    {
      "id": "source-spaceoptimized",
      "name": "Rolling scalar DP",
      "sourceName": "spaceOptimized",
      "start": 53,
      "end": 68,
      "idea": "Reduce stored states for ways(i), number of step sequences to reach i without changing the recurrence.",
      "steps": [
        "Initialize retained base values: ways(0)=ways(1)=1.",
        "Apply ways(i)=ways(i−1)+ways(i−2). Read both previous values before shifting the rolling scalars.",
        "Return ways(n) after the last layer."
      ],
      "time": "O(n)",
      "space": "O(1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n).",
      "spaceWhy": "A fixed number of scalar variables. Total auxiliary space is O(1).",
      "note": "Signed int overflows for n≥46.",
      "editorialIndex": 3
    }
  ],
  "dp-frog-jump": [
    {
      "id": "source-solve",
      "name": "Top-down memoization",
      "sourceName": "solve",
      "start": 19,
      "end": 35,
      "idea": "Cache the result of E(i), least energy to reach stone i so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: E(0)=0.",
        "For an uncached state apply: Minimize E(i−d)+abs(h[i]−h[i−d]) over valid d=1,2.",
        "Store the returned value, then read E(n−1)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n), with an additional O(n) recursion stack.",
      "note": "The source assumes at least one stone; int addition can overflow even if the optimal energy fits. Memo callers must initialize the cache to −1.",
      "editorialIndex": 0
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 41,
      "end": 64,
      "idea": "Compute E(i), least energy to reach stone i in dependency order using a full table.",
      "steps": [
        "Initialize base entries: E(0)=0.",
        "Fill in this order: Increasing stone index. Apply Minimize E(i−d)+abs(h[i]−h[i−d]) over valid d=1,2.",
        "Read the result: E(n−1)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n); no recursion stack.",
      "note": "The source assumes at least one stone; int addition can overflow even if the optimal energy fits.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Rolling scalar DP",
      "sourceName": "spaceOptimized",
      "start": 70,
      "end": 95,
      "idea": "Reduce stored states for E(i), least energy to reach stone i without changing the recurrence.",
      "steps": [
        "Initialize retained base values: E(0)=0.",
        "Apply Minimize E(i−d)+abs(h[i]−h[i−d]) over valid d=1,2. Read both previous values before shifting the rolling scalars.",
        "Return E(n−1) after the last layer."
      ],
      "time": "O(n)",
      "space": "O(1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n).",
      "spaceWhy": "A fixed number of scalar variables. Total auxiliary space is O(1).",
      "note": "The source assumes at least one stone; int addition can overflow even if the optimal energy fits.",
      "editorialIndex": 2
    }
  ],
  "largest-element": [
    {
      "id": "source-largest",
      "name": "Single scan — maximum",
      "sourceName": "largest",
      "start": 6,
      "end": 15,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Keep the greatest element seen so far.",
      "timeWhy": "There are n comparisons and possible assignments.",
      "spaceWhy": "One maximum variable and loop index.",
      "note": "Assumes a nonempty array, as in the lesson.",
      "steps": [
        "Initialize large to INT_MIN.",
        "Scan all n values and replace large when a[i] is greater.",
        "Return large."
      ],
      "editorialIndex": 1
    }
  ],
  "second-extrema": [
    {
      "id": "source-bruteforce",
      "name": "Sorting — source attempt",
      "sourceName": "bruteForce",
      "start": 10,
      "end": 23,
      "time": "O(n log n)",
      "space": "O(log n) typical sort stack",
      "idea": "Sort the original array, then read positions adjacent to its ends.",
      "timeWhy": "std::sort dominates constant-time indexing and output.",
      "spaceWhy": "No extra array; std::sort typically uses a logarithmic call stack.",
      "note": "Incorrect for duplicate extrema (e.g. 1,1,2,3). The small-n check does not return, so n=0 or 1 may access out of bounds. This is not sort-and-deduplicate.",
      "steps": [
        "Sort a[0..n).",
        "Use a[1] and a[n−2] as second extrema.",
        "Print the two positions."
      ]
    },
    {
      "id": "source-betterapp",
      "name": "Two scans — extrema and distinct neighbors",
      "sourceName": "betterApp",
      "start": 32,
      "end": 59,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Find min/max first, then their nearest distinct neighbors.",
      "timeWhy": "Two scans of n values each.",
      "spaceWhy": "Four extrema and loop indices.",
      "note": "All-equal input leaves INT_MAX/INT_MIN sentinels; missing second distinct values should yield NONE. Small-n check prints but does not return.",
      "steps": [
        "Find the smallest and largest values.",
        "Scan again for the least value different from the minimum and greatest value different from the maximum.",
        "Print both candidates."
      ]
    },
    {
      "id": "source-optimalapp",
      "name": "Running extrema — two helper scans",
      "sourceName": "second_smallest + second_largest + optimalApp",
      "start": 64,
      "end": 109,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Maintain the best and second-best distinct values in each helper.",
      "timeWhy": "second_smallest and second_largest each scan n elements.",
      "spaceWhy": "Each sequential helper keeps two extrema; no input copies.",
      "note": "Sentinels can be returned when no second distinct value exists. The wrapper does not implement the required NONE contract.",
      "steps": [
        "Update the two smallest distinct candidates in second_smallest.",
        "Update the two largest distinct candidates in second_largest.",
        "The wrapper calls both helpers and prints their results."
      ]
    }
  ],
  "linear-search": [
    {
      "id": "source-liners",
      "name": "Linear search — early-return bug",
      "sourceName": "linerS",
      "start": 8,
      "end": 16,
      "time": "O(n) including input copy; O(1) body",
      "space": "O(n) including input copy",
      "idea": "The intended search is linear, but the original exits immediately.",
      "timeWhy": "Passing a vector lvalue by value copies n elements; the body checks at most one.",
      "spaceWhy": "The local vector copy takes O(n) space.",
      "note": "Incorrect if the target exists later (e.g. [1,2], target 2). Empty input has no return. The editorial method and practice reference scan all elements until a match.",
      "steps": [
        "Copy the vector on entry.",
        "Check the first element.",
        "Return true on equality or false immediately otherwise."
      ]
    }
  ],
  "arrays-rotate-left-d": [
    {
      "id": "source-bruteforce",
      "name": "Temporary buffer — right rotation",
      "sourceName": "bruteForce",
      "start": 9,
      "end": 31,
      "time": "O(n)",
      "space": "O(d), d reduced modulo n",
      "idea": "Save the suffix and move it to the front.",
      "timeWhy": "Copy d entries, shift n−d entries, then print n entries.",
      "spaceWhy": "Temporary variable-length array holds d elements.",
      "note": "This is RIGHT rotation, not LEFT. VLA is nonstandard C++; n=0 would divide by zero. See the reference for the requested direction.",
      "steps": [
        "Reduce d modulo n.",
        "Copy the last d elements into temp.",
        "Shift the earlier elements d places right, then restore the saved suffix at the start."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Three reversals — right rotation",
      "sourceName": "optimal",
      "start": 37,
      "end": 50,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Reverse the two blocks split at n−d, then reverse all elements.",
      "timeWhy": "Each element is touched a constant number of times; printing is linear.",
      "spaceWhy": "Only reversal indices and scalars.",
      "note": "This implements RIGHT rotation by d. For LEFT rotation split at d instead of n−d. The editorial/reference is correct for the requested direction.",
      "steps": [
        "Reduce d modulo n.",
        "Reverse the first n−d elements and the last d elements separately.",
        "Reverse the entire array and print."
      ]
    }
  ],
  "arrays-union": [
    {
      "id": "source-bruteforce",
      "name": "Ordered set — deduplicate",
      "sourceName": "bruteforce",
      "start": 12,
      "end": 30,
      "time": "O((n+m) log(n+m+1))",
      "space": "O(n+m) including input copies",
      "idea": "Insert both arrays into an ordered set.",
      "timeWhy": "There are n+m insertions, each logarithmic in the number of distinct elements, plus a traversal.",
      "spaceWhy": "Both vectors are copied and the set may hold n+m keys.",
      "note": "Source prints no values rather than NONE when both arrays are empty.",
      "steps": [
        "Insert all entries of the first vector.",
        "Insert the second vector into the same set.",
        "Print the set in sorted order."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Two pointers — sorted union",
      "sourceName": "optimal",
      "start": 32,
      "end": 70,
      "time": "O(n+m)",
      "space": "O(n+m) including copies and result",
      "idea": "Merge sorted arrays and skip repeats.",
      "timeWhy": "Each pointer advances at most its array length; the result traversal is linear.",
      "spaceWhy": "The vector parameters are by value; the result can also contain n+m entries.",
      "note": "Requires sorted inputs. Empty result prints nothing rather than NONE.",
      "steps": [
        "Compare the current front of each array and choose the smaller value.",
        "Append only if different from the last emitted value.",
        "Drain either remaining array, applying the same duplicate check."
      ],
      "editorialIndex": 0
    }
  ],
  "arrays-intersection": [
    {
      "id": "source-bruteforce",
      "name": "Nested matching — visited indices",
      "sourceName": "bruteforce",
      "start": 4,
      "end": 29,
      "time": "O(nm+n+m)",
      "space": "O(n+m) including copies and result",
      "idea": "Match each value with one unused equal occurrence in the second array.",
      "timeWhy": "Each of n values may inspect m entries; copies and output take linear time.",
      "spaceWhy": "Copied input vectors, m visited flags and up to min(n,m) results.",
      "note": "Assumes both arrays are sorted; preserves multiplicity, not a distinct set. Empty result prints nothing.",
      "steps": [
        "For each a1[i], scan a2 until an unused match is found or a2[j] exceeds it.",
        "Mark matched index as visited and append a1[i].",
        "Print all matched values."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Two pointers — multiset intersection",
      "sourceName": "optimal",
      "start": 31,
      "end": 57,
      "time": "O(n+m)",
      "space": "O(n+m) including copies and result",
      "idea": "Walk both sorted arrays and consume matching pairs.",
      "timeWhy": "Every iteration advances at least one pointer.",
      "spaceWhy": "By-value input copies dominate; result can contain min(n,m) values.",
      "note": "Preserves duplicate multiplicity; an empty result prints nothing instead of NONE.",
      "steps": [
        "Compare a1[i] with a2[j].",
        "On equality append one occurrence and advance both; otherwise advance the smaller.",
        "Stop when either array ends and print."
      ],
      "editorialIndex": 0
    }
  ],
  "arrays-consecutive-ones": [
    {
      "id": "source-maxconsones",
      "name": "Running streak — source attempt",
      "sourceName": "maxConsOnes",
      "start": 4,
      "end": 20,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Count each consecutive run of ones and retain the longest.",
      "timeWhy": "A single iteration per element.",
      "spaceWhy": "Two counters and an index.",
      "note": "All-zero input returns INT_MIN, not 0, because maximum is initialized incorrectly. The reference initializes maximum to zero.",
      "steps": [
        "Start cnt=0 and maximum=INT_MIN.",
        "On a one, increment cnt and update maximum.",
        "On a zero, reset cnt. Return maximum."
      ]
    }
  ],
  "arrays-longest-subarray-sum": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — recompute every sum",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 21,
      "time": "O(n³)",
      "space": "O(1)",
      "idea": "Enumerate every interval and calculate its sum directly.",
      "timeWhy": "The sum of interval lengths over all start/end pairs grows as Θ(n³).",
      "spaceWhy": "Only indices, total and maximum length.",
      "note": "Uses int sums and target, too narrow for the allowed bounds.",
      "steps": [
        "Fix start i and end j.",
        "Use an innermost loop to sum all elements in [i,j].",
        "If the sum equals target k, update maximum length."
      ]
    },
    {
      "id": "source-bruteforcebetter",
      "name": "Better — incremental interval sum",
      "sourceName": "bruteForceBetter",
      "start": 22,
      "end": 37,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Reuse the running sum when extending a fixed-start interval.",
      "timeWhy": "n(n+1)/2 end extensions, each doing constant work.",
      "spaceWhy": "Running sum, indices and length.",
      "note": "Uses int sums and target, too narrow for the allowed bounds.",
      "steps": [
        "For each start reset sum to zero.",
        "Extend the end and add only its new value.",
        "Update the longest length on equality with k."
      ]
    },
    {
      "id": "source-better",
      "name": "Prefix map — linear scan of map",
      "sourceName": "better",
      "start": 41,
      "end": 70,
      "time": "O(n²)",
      "space": "O(n)",
      "idea": "Store the earliest index of each prefix sum, but search the map by iteration.",
      "timeWhy": "The map can contain i distinct prefixes at iteration i; the range-for scans them all. Logarithmic insertion does not remove the quadratic term.",
      "spaceWhy": "Up to n distinct prefix sums with earliest positions.",
      "note": "Despite the O(n log n) comment, the direct map lookup is commented out. The actual map iteration makes this quadratic in the worst case; int can overflow. The reference performs direct lookup in a 64-bit hash map.",
      "steps": [
        "Accumulate prefix sum.",
        "If it equals k, update length i+1; otherwise also scan the map for sum−k.",
        "Keep only the earliest index of each sum."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Sliding window — nonnegative-only",
      "sourceName": "optimal",
      "start": 73,
      "end": 98,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Grow the right endpoint and shrink from the left when the total is too large.",
      "timeWhy": "Each pointer moves at most n times in total, even with the nested while.",
      "spaceWhy": "Two pointers, running total and length.",
      "note": "Only suitable for nonnegative arrays and nonnegative target; signed inputs break the monotonicity (e.g. [3,-2], k=1). Uses int. The general reference uses prefix sums.",
      "steps": [
        "Add the next right value to sum.",
        "While sum>k remove values from the left.",
        "If sum==k update the best length."
      ]
    }
  ],
  "arrays-majority-half": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — threshold bug",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 20,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Count each candidate by scanning all elements.",
      "timeWhy": "At most n full scans of length n.",
      "spaceWhy": "A candidate, counter and loop indices.",
      "note": "Uses count >= floor(n/2), but majority requires strictly more than n/2. For [1,2,3], it wrongly prints 1.",
      "steps": [
        "Try each input as candidate.",
        "Count equal occurrences in all n entries.",
        "Print and stop at the first count meeting the source threshold."
      ]
    },
    {
      "id": "source-better",
      "name": "Hash frequencies — threshold bug",
      "sourceName": "better",
      "start": 22,
      "end": 36,
      "time": "O(n) expected; O(n²) worst",
      "space": "O(n)",
      "idea": "Gather frequency counts in a hash map.",
      "timeWhy": "Expected constant work per hash increment and linear iteration; collisions make individual operations linear in the worst case.",
      "spaceWhy": "One entry per distinct value.",
      "note": "Same >= floor(n/2) bug; can print several non-majority keys without separation. Correct threshold is count>n/2.",
      "steps": [
        "Build value frequencies.",
        "Iterate all hash entries.",
        "Print keys meeting the source threshold."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Boyer–Moore — verification bug",
      "sourceName": "optimal",
      "start": 39,
      "end": 71,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Cancel unequal candidates, then count occurrences of the survivor.",
      "timeWhy": "Two linear passes.",
      "spaceWhy": "One candidate and two counters.",
      "note": "Second pass uses >= floor(n/2), not > n/2; also prints nothing when rejected rather than NONE. The reference uses the strict threshold.",
      "steps": [
        "Replace candidate when the balance is zero.",
        "Increase balance for matches, decrease it for nonmatches.",
        "Count the final candidate in a second pass."
      ]
    }
  ],
  "arrays-alternate-balanced": [
    {
      "id": "source-bruteforce",
      "name": "Stable sign buckets",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 22,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Split nonnegative and negative numbers, then interleave them in the input.",
      "timeWhy": "Grouping, interleaving and printing are linear.",
      "spaceWhy": "The two temporary vectors hold n values together.",
      "note": "Requires equal numbers of nonnegative and negative entries, as in this lesson.",
      "steps": [
        "Collect values >=0 in pos and others in neg.",
        "Write pos[i] at 2i and neg[i] at 2i+1.",
        "Print the array."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Direct parity positions — zero caveat",
      "sourceName": "optimal",
      "start": 24,
      "end": 41,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Build a new vector by writing each sign into even or odd positions.",
      "timeWhy": "One placement per value and one output scan.",
      "spaceWhy": "Output vector of n values plus two indices.",
      "note": "Source classifies zero as negative (a[i]>0), but this lesson classifies zero as nonnegative. That mismatch can overrun one group’s slots. Both source methods have linear time and space.",
      "steps": [
        "Initialize even position 0 and odd position 1.",
        "Place positive entries at even positions and all other entries at odd positions.",
        "Advance the selected index by two."
      ]
    }
  ],
  "arrays-alternate-general": [
    {
      "id": "source-bruteforce",
      "name": "Stable buckets — unequal group sizes",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 40,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Interleave the two sign groups until one runs out, then append the remainder.",
      "timeWhy": "Partition n values, place 2 min(p,q) alternating entries, and write the remaining |p−q| values.",
      "spaceWhy": "Two buckets store n values total.",
      "note": "",
      "steps": [
        "Collect nonnegative and negative values in stable order.",
        "Write pairs while both groups have items.",
        "Append remaining values from the longer group, then print."
      ],
      "editorialIndex": 0
    }
  ],
  "arrays-next-permutation": [
    {
      "id": "source-bruteforce",
      "name": "Standard library — next_permutation",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 10,
      "time": "O(n)",
      "space": "O(1) typical iterative implementation",
      "idea": "Use the STL to compute the next lexicographic ordering.",
      "timeWhy": "std::next_permutation processes at most a linear number of elements and swaps; printing is linear.",
      "spaceWhy": "Typical in-place implementation needs only iterators and scalar state.",
      "note": "Despite the function name bruteForce, it does not enumerate all permutations.",
      "steps": [
        "Call next_permutation on the complete vector.",
        "If already the greatest ordering, the library transforms it to the smallest.",
        "Print the result."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Manual pivot and suffix reversal",
      "sourceName": "optimal",
      "start": 12,
      "end": 40,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Find the rightmost ascent, increase that pivot, then minimize the suffix.",
      "timeWhy": "Pivot search, successor search, suffix reversal and output each take at most linear time.",
      "spaceWhy": "A pivot index and scalar loop state.",
      "note": "",
      "steps": [
        "Search backwards for the rightmost a[i]<a[i+1].",
        "If absent, reverse the whole array and return.",
        "Otherwise swap the pivot with the rightmost greater value, then reverse the suffix."
      ],
      "editorialIndex": 0
    }
  ],
  "arrays-leaders": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — compare the suffix",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 22,
      "time": "O(n²)",
      "space": "O(n) including result",
      "idea": "Check that each candidate is strictly greater than every element to its right.",
      "timeWhy": "In the worst case of decreasing input, n(n−1)/2 comparisons are performed.",
      "spaceWhy": "A vector can retain all n leaders; only scalars besides it.",
      "note": "Leaders are strict, not greater-or-equal.",
      "steps": [
        "For each index, set a leader flag.",
        "Scan all later values; clear the flag on an equal or greater value.",
        "Collect candidates that survive and print them in order."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Suffix maximum — right-to-left scan",
      "sourceName": "optimal",
      "start": 24,
      "end": 39,
      "time": "O(n)",
      "space": "O(n) including result",
      "idea": "Track the greatest value to the right and collect new strict maxima.",
      "timeWhy": "One reverse scan, one result reversal and one output scan.",
      "spaceWhy": "The result can have n leaders. Scalars beyond the result are constant.",
      "note": "For full int range, an INT_MIN last value would be skipped; the current lesson bounds exclude INT_MIN.",
      "steps": [
        "Start maximum at INT_MIN.",
        "Scan right to left; append and update when a[i]>maxi.",
        "Reverse the collected leaders and print."
      ],
      "editorialIndex": 0
    }
  ],
  "arrays-longest-consecutive": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — repeated linear searches",
      "sourceName": "linearSearch + bruteForce",
      "start": 4,
      "end": 32,
      "time": "O(n³) worst",
      "space": "O(1)",
      "idea": "From every value, repeatedly search the entire array for its successor.",
      "timeWhy": "Up to n starts, up to n successor searches per start, and O(n) work per linearSearch. A consecutive input can realize cubic work.",
      "spaceWhy": "Only scalar counters; the helper takes the vector by reference.",
      "note": "The source comment O(n²) overlooks the cost of each scan. Returns 1 on empty input; x+1 can overflow at INT_MAX outside lesson bounds.",
      "steps": [
        "Treat each element as a sequence start.",
        "Call linearSearch for x+1; advance while found.",
        "Track the longest count."
      ]
    },
    {
      "id": "source-better",
      "name": "Sort and scan",
      "sourceName": "better",
      "start": 54,
      "end": 74,
      "time": "O(n log n)",
      "space": "O(log n) typical sort stack",
      "idea": "Sort values and count consecutive distinct neighbors while skipping duplicates.",
      "timeWhy": "Sorting dominates the following single scan.",
      "spaceWhy": "Only scalars beyond the typical logarithmic sorting stack.",
      "note": "Returns 1 on empty input; arithmetic a[i]−1 can overflow at INT_MIN outside lesson bounds.",
      "steps": [
        "Sort the array in place.",
        "Extend the run if the value follows lastSmaller; reset on a new nonconsecutive value.",
        "Ignore duplicates and track longest."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Hash set — extend only sequence starts",
      "sourceName": "optimal",
      "start": 76,
      "end": 100,
      "time": "O(n) expected; O(n²) worst",
      "space": "O(n)",
      "idea": "Build a hash set and only extend runs whose predecessor is absent.",
      "timeWhy": "Each distinct value is extended once across all runs, so expected total hash work is linear. Collisions can make each operation linear.",
      "spaceWhy": "At most n distinct integers in the set.",
      "note": "Returns 1 for empty input, but the lesson requires 0. The reference handles empty input.",
      "steps": [
        "Insert all values into the set.",
        "For each key, skip it if its predecessor exists.",
        "Otherwise advance to successive values and update the longest run."
      ]
    }
  ],
  "arrays-matrix-zeroes": [
    {
      "id": "source-bruteforce",
      "name": "Row/column marking — sentinel collision",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 37,
      "time": "O(mn(m+n))",
      "space": "O(1)",
      "idea": "Mark the row and column of every zero with −1, then replace markers.",
      "timeWhy": "Up to mn zero cells trigger m+n marking operations; two matrix passes add O(mn).",
      "spaceWhy": "Input cells serve as markers; no separate arrays.",
      "note": "Incorrect if a legitimate −1 occurs in a row/column without a zero; the lesson permits −1. The two other methods do not need a sentinel.",
      "steps": [
        "Scan every matrix cell.",
        "When a zero is found, overwrite nonzero cells of its row and column with −1.",
        "Sweep again and replace every −1 with zero."
      ]
    },
    {
      "id": "source-better",
      "name": "Separate row and column markers",
      "sourceName": "better",
      "start": 40,
      "end": 69,
      "time": "O(mn)",
      "space": "O(m+n)",
      "idea": "Record which rows and columns contain an original zero.",
      "timeWhy": "Three matrix scans, each of mn cells.",
      "spaceWhy": "Two marker vectors of sizes m and n.",
      "note": "",
      "steps": [
        "Create zero-initialized row and column flags.",
        "Mark flags for each original zero.",
        "On the second traversal clear cells whose row or column is marked."
      ]
    },
    {
      "id": "source-optimal",
      "name": "In-place border markers",
      "sourceName": "optimal",
      "start": 71,
      "end": 113,
      "time": "O(mn)",
      "space": "O(1)",
      "idea": "Use the first row and column as markers and one scalar for column zero.",
      "timeWhy": "Marking, interior clearing, border clearing and output are bounded by a constant number of matrix traversals.",
      "spaceWhy": "All markers reside inside the matrix except col0.",
      "note": "Requires a nonempty rectangular matrix; updates in place.",
      "steps": [
        "Mark a[i][0] and a[0][j] for zero cells, using col0 for j=0.",
        "Clear the interior from those markers.",
        "Clear the first row using a[0][0] and first column using col0."
      ]
    }
  ],
  "arrays-rotate-matrix": [
    {
      "id": "source-bruteforce",
      "name": "Auxiliary matrix — clockwise mapping",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 21,
      "time": "O(n²)",
      "space": "O(n²)",
      "idea": "Write each cell (i,j) to (j,n−1−i) in a new square matrix.",
      "timeWhy": "Allocate, fill and print n² entries.",
      "spaceWhy": "The result matrix holds n² entries, excluding the original input.",
      "note": "The index formula requires a square matrix, as in the lesson.",
      "steps": [
        "Allocate a second square matrix.",
        "Map each original cell into its rotated position.",
        "Print the new matrix."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Transpose and reverse — last-row bug",
      "sourceName": "optimal",
      "start": 23,
      "end": 43,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Transpose across the diagonal and reverse rows to rotate clockwise.",
      "timeWhy": "The transpose visits Θ(n²) pairs and row reversals/output also take O(n²).",
      "spaceWhy": "Only swap state and indices.",
      "note": "The source skips reversing the last row (i<m−1). For [[1,2],[3,4]] it yields [[3,1],[2,4]] instead of [[3,1],[4,2]]. Use the reference, which reverses every row.",
      "steps": [
        "Swap each pair above the diagonal.",
        "Reverse rows 0 through n−2 as the original loop does.",
        "Print the resulting matrix."
      ]
    }
  ],
  "arrays-spiral-matrix": [
    {
      "id": "source-optimal",
      "name": "Shrinking boundaries — spiral order",
      "sourceName": "optimal",
      "start": 4,
      "end": 42,
      "time": "O(mn)",
      "space": "O(mn) including result",
      "idea": "Consume one boundary at a time until the remaining rectangle is empty.",
      "timeWhy": "Each entry is appended exactly once, then printed once.",
      "spaceWhy": "The vector ans stores mn entries; boundary variables alone are constant.",
      "note": "The reference streams the output, so it uses less auxiliary memory.",
      "steps": [
        "Traverse top row and right column; shrink their boundaries.",
        "If rows remain, traverse the bottom from right to left.",
        "If columns remain, traverse the left from bottom to top; repeat."
      ]
    }
  ],
  "arrays-count-subarrays-sum": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — all interval sums",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 20,
      "time": "O(n³)",
      "space": "O(1)",
      "idea": "Recalculate the sum for each candidate interval.",
      "timeWhy": "All interval lengths together contribute Θ(n³) additions.",
      "spaceWhy": "Only indices, sum and counter.",
      "note": "Uses int for sums, target and count; all can overflow/exceed int under the lesson bounds.",
      "steps": [
        "Enumerate starts and ends.",
        "Compute each interval sum with an innermost loop.",
        "Increase count when sum==k."
      ]
    },
    {
      "id": "source-better",
      "name": "Better — rolling interval sums",
      "sourceName": "better",
      "start": 23,
      "end": 36,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Extend each interval without summing it again from scratch.",
      "timeWhy": "n(n+1)/2 extensions.",
      "spaceWhy": "Running sum and count plus indices.",
      "note": "Uses int for sums, target and count; the lesson requires wider values.",
      "steps": [
        "Initialize sum to zero for each start.",
        "Extend the end and add a[end].",
        "Increment count on equality."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Prefix frequency hash map",
      "sourceName": "optimal",
      "start": 38,
      "end": 52,
      "time": "O(n) expected; O(n²) worst",
      "space": "O(n)",
      "idea": "Count earlier prefixes equal to current prefix minus k.",
      "timeWhy": "With normal hash distribution, each of n iterations performs constant expected work; worst collisions cost O(n²).",
      "spaceWhy": "At most O(n) prefix keys (operator[] may insert queried keys too).",
      "note": "Logic is correct, but int prefix/target/count can overflow. For n=100000 zeroes and k=0 there are 5,000,050,000 valid intervals. Use the 64-bit reference.",
      "steps": [
        "Seed mapp[0]=1 for the empty prefix.",
        "Accumulate preSum and add mapp[preSum−k] to the count.",
        "Increment the current prefix frequency after querying."
      ]
    }
  ],
  "arrays-count-xor-k": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — incremental XOR",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 18,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Enumerate every interval, updating its XOR as it extends.",
      "timeWhy": "n(n+1)/2 endpoint extensions.",
      "spaceWhy": "An XOR accumulator and count.",
      "note": "The count can exceed int (e.g. 100000 zeroes, k=0).",
      "steps": [
        "For each start reset xorr to zero.",
        "Extend the right endpoint by XORing the next value.",
        "Count intervals whose XOR equals k."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Prefix XOR frequency map",
      "sourceName": "optimal",
      "start": 20,
      "end": 38,
      "time": "O(n) expected; O(n²) worst",
      "space": "O(n)",
      "idea": "Use P[j] XOR P[i−1]=k to look for an earlier prefix equal to P[j] XOR k.",
      "timeWhy": "Expected constant-time hash query/increment per element; collisions can degrade them to linear.",
      "spaceWhy": "At most n+1 distinct prefix values.",
      "note": "cnt uses int and can overflow for many valid intervals. The reference uses a 64-bit count.",
      "steps": [
        "Seed prefix zero with frequency one.",
        "XOR the next value into the prefix and query prefix XOR k.",
        "Add the earlier frequency, then insert/increment the current prefix."
      ]
    }
  ],
  "arrays-pascal-triangle": [
    {
      "id": "source-approach1",
      "name": "Full table — addition recurrence",
      "sourceName": "approach1",
      "start": 5,
      "end": 26,
      "time": "O(n²)",
      "space": "O(n²)",
      "idea": "Build each row from the two parents in the previous row.",
      "timeWhy": "The triangle contains n(n+1)/2 cells, computed and printed once.",
      "spaceWhy": "Every row remains in the triangle vector.",
      "note": "Uses int coefficients, insufficient for up to 60 rows. The reference uses 64-bit storage and a rolling row.",
      "steps": [
        "Build each row of length i+1, initially ones.",
        "For interior positions sum the adjacent parents.",
        "Append the row, then print the complete triangle."
      ]
    },
    {
      "id": "source-approach1_other",
      "name": "Full table — multiplicative coefficients",
      "sourceName": "approach1_other",
      "start": 49,
      "end": 74,
      "time": "O(n²)",
      "space": "O(n²)",
      "idea": "Build every row from successive binomial coefficients.",
      "timeWhy": "Across n rows there are n(n+1)/2 entries; each recurrence update is constant time.",
      "spaceWhy": "All generated rows are kept in memory.",
      "note": "Uses long long; multiplication intermediates must also fit. The reference streams rows with linear auxiliary space.",
      "steps": [
        "Begin each row with coefficient 1.",
        "Multiply by (i−j) and divide by j in the inner loop.",
        "Store and print every row."
      ]
    },
    {
      "id": "source-approach2",
      "name": "Single row — separate subproblem",
      "sourceName": "approach2",
      "start": 31,
      "end": 46,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Generate only the requested 1-based row via the binomial coefficient recurrence.",
      "timeWhy": "n coefficients are computed and printed.",
      "spaceWhy": "The vector stores n coefficients.",
      "note": "Solves one row only, not the full-triangle lesson. Positive 1-based row number is assumed; intermediate products must fit.",
      "steps": [
        "Start val=1 and append it.",
        "For j from 1 to rowNum−1 update val using (rowNum−j)/j.",
        "Append and print that one row."
      ]
    },
    {
      "id": "source-approach3",
      "name": "Single coefficient — separate subproblem",
      "sourceName": "approach3",
      "start": 79,
      "end": 89,
      "time": "O(c)",
      "space": "O(1)",
      "idea": "Evaluate the binomial coefficient for one 1-based row and column.",
      "timeWhy": "The loop runs col−1 times (denote this number by c).",
      "spaceWhy": "One running long long coefficient and indices.",
      "note": "Requires 1≤col≤row; solves only one coefficient, not the full triangle. Intermediate products must fit.",
      "steps": [
        "Convert row,col to zero-based r,c.",
        "Multiply by r−i+1 then divide by i for i=1..c.",
        "Print the resulting C(r,c)."
      ]
    }
  ],
  "arrays-majority-third": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — count each candidate",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 28,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Count candidates and retain at most two whose frequency exceeds n/3.",
      "timeWhy": "The outer loop may perform n full frequency scans.",
      "spaceWhy": "At most two results because three values cannot each occur more than n/3 times.",
      "note": "Results are in discovery order rather than sorted order; no matches prints nothing rather than NONE.",
      "steps": [
        "Skip a candidate equal to the first recorded answer.",
        "Count its occurrences across the array.",
        "Append it if count>floor(n/3); stop after two results."
      ]
    },
    {
      "id": "source-better",
      "name": "Hash frequencies",
      "sourceName": "better",
      "start": 30,
      "end": 49,
      "time": "O(n) expected; O(n²) worst",
      "space": "O(n)",
      "idea": "Count every value and check its frequency against n/3.",
      "timeWhy": "Hash updates are expected constant time but may become linear with collisions; iterating entries is linear.",
      "spaceWhy": "Map of up to n frequencies; at most two result values.",
      "note": "unordered_map traversal is not sorted, so output order may not match the contract. No NONE handling.",
      "steps": [
        "Count all values in an unordered_map.",
        "Keep keys whose count>floor(n/3).",
        "Print those keys."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Two-candidate voting — uninitialized state",
      "sourceName": "optimal",
      "start": 52,
      "end": 100,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Cancel triples of distinct elements and then verify the surviving candidates.",
      "timeWhy": "One voting scan and one counting scan; printing at most two values is constant.",
      "spaceWhy": "Two candidates, voting counters and verification counters.",
      "note": "Reads ele2/ele1 before initialization, including the first iteration: undefined behavior. It also does not sort the output or print NONE. Use initialized candidate state in the reference.",
      "steps": [
        "Try to fill either zero-balance slot, otherwise vote for a matching candidate or decrement both.",
        "Count both surviving candidates across input.",
        "Keep those occurring more than floor(n/3)."
      ]
    }
  ],
  "arrays-three-sum": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — triples and ordered set",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 29,
      "time": "O(n³ log(r+2)) upper bound",
      "space": "O(r) including result",
      "idea": "Enumerate triples, normalize each match and deduplicate in an ordered set.",
      "timeWhy": "O(n³) triple checks; successful matches each insert into a tree of at most r distinct triplets, with logarithmic insertion.",
      "spaceWhy": "Set and result vector both store r fixed-size triplets.",
      "note": "r denotes distinct matching triplets. int sum can overflow at lesson bounds; empty result prints nothing.",
      "steps": [
        "Enumerate indices i<j<k.",
        "On zero sum, sort the three values and insert them into the set.",
        "Copy unique triplets to a vector and print."
      ]
    },
    {
      "id": "source-better",
      "name": "Hash complements — last-index omission",
      "sourceName": "better",
      "start": 31,
      "end": 61,
      "time": "O(n² log(r+2)) expected; O(n³) worst",
      "space": "O(n+r) including result",
      "idea": "For each fixed start, search previously visited inner values for the complement.",
      "timeWhy": "O(n²) hash operations plus tree insertions of matches; worst hash collisions yield O(n³) work.",
      "spaceWhy": "A hash set of O(n) values and r distinct output triplets in set/vector.",
      "note": "The loop excludes index n−1, so it never considers a triple containing that index; it can miss unique triplets (e.g. [-1,0,1]). Use the reference. The complement fits int within the current lesson bounds.",
      "steps": [
        "Fix i and clear the hash set.",
        "For j=i+1 to n−2, seek −(nums[i]+nums[j]) among earlier inner values.",
        "Insert normalized matches into the result set, then insert nums[j]."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Sorted two pointers",
      "sourceName": "optimal",
      "start": 64,
      "end": 100,
      "time": "O(n²)",
      "space": "O(r+log n) including result and sort stack",
      "idea": "Fix one sorted value, then find pairs using inward-moving pointers.",
      "timeWhy": "Sort in O(n log n); up to n linear scans dominate.",
      "spaceWhy": "Materializes r triplets; typical sort stack O(log n).",
      "note": "int sum can overflow when three allowed values total outside int; reference uses wider arithmetic and streams output.",
      "steps": [
        "Sort the vector and skip duplicate fixed values.",
        "Compare the sum at i,j,k; adjust j or k by its sign.",
        "On a match save the triple and skip repeated endpoints."
      ]
    }
  ],
  "arrays-four-sum": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — quadruples and ordered set",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 33,
      "time": "O(n⁴ log(r+2)) upper bound",
      "space": "O(r+log n) including result",
      "idea": "Sort and enumerate quadruples, using a tree set for uniqueness.",
      "timeWhy": "O(n⁴) checks; on each success a logarithmic set insertion is performed.",
      "spaceWhy": "r distinct quadruples are materialized in both the set and copied result; typical sort stack is logarithmic.",
      "note": "int target and sum are too narrow for the lesson’s range. r denotes distinct quadruples.",
      "steps": [
        "Sort input so tuples are normalized.",
        "Enumerate i<j<k<l and test their sum.",
        "Insert successful tuples and print the ordered unique set."
      ]
    },
    {
      "id": "source-better",
      "name": "Hash complements + ordered set",
      "sourceName": "better",
      "start": 36,
      "end": 66,
      "time": "O(n³ log(r+2)) expected; O(n⁴) worst",
      "space": "O(n+r) including result",
      "idea": "Fix two indices and use a hash set to find a fourth value paired with an inner index.",
      "timeWhy": "O(n³) expected constant-time hash operations, plus logarithmic tree insertion for matching tuples; pathological collisions give O(n⁴).",
      "spaceWhy": "O(n) hash storage per fixed pair plus r tuples in the set/result.",
      "note": "int arithmetic and target can overflow/exceed int; use the 64-bit reference. Empty result prints nothing.",
      "steps": [
        "Fix i and j, initialize empty hash set.",
        "For each later k compute the missing fourth value and look it up among earlier inner values.",
        "Sort and store a matching quadruple; insert nums[k] into the hash set."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Sorted two pointers — 64-bit sums",
      "sourceName": "optimal",
      "start": 69,
      "end": 114,
      "time": "O(n³)",
      "space": "O(r+log n) including result and sort stack",
      "idea": "Fix two sorted values and solve the remaining pair with two pointers.",
      "timeWhy": "Two fixed-index loops each run O(n), with a linear pointer sweep for each pair.",
      "spaceWhy": "A materialized result of r tuples plus typical logarithmic sort stack.",
      "note": "Uses long long for sums, but target arrives as int before conversion; cannot represent all permitted targets. The reference reads target in 64 bits.",
      "steps": [
        "Sort the array and skip duplicate i and j.",
        "Use two opposing pointers for the remaining pair, computing sum with 1LL.",
        "On a match collect the tuple and skip duplicated endpoints."
      ]
    }
  ],
  "arrays-longest-zero-sum": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — running subarray sums",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 22,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Search all intervals, extending each sum incrementally.",
      "timeWhy": "n(n+1)/2 endpoint updates.",
      "spaceWhy": "Only sum, length and index variables.",
      "note": "int sum can overflow within the lesson bounds.",
      "steps": [
        "Fix a start and reset sum/count.",
        "Extend the end, adding each new value.",
        "Update maximum length when the running sum is zero."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Earliest prefix hash map",
      "sourceName": "optimal",
      "start": 24,
      "end": 45,
      "time": "O(n) expected; O(n²) worst",
      "space": "O(n)",
      "idea": "Equal prefix sums delimit zero-sum intervals; retain the first occurrence.",
      "timeWhy": "One scan with expected constant-time hash operations; worst collisions cost quadratic time.",
      "spaceWhy": "The hash map can contain n distinct prefix sums.",
      "note": "The source comment SC O(1) ignores its map. int prefix sums can overflow; reference uses 64-bit prefixes.",
      "steps": [
        "If current prefix sum is zero, record a prefix of length i+1.",
        "Otherwise query whether this prefix already has an earliest index.",
        "Update length on a match; insert only on first occurrence."
      ]
    }
  ],
  "arrays-merge-intervals": [
    {
      "id": "source-bruteforce",
      "name": "Sort and nested merge — repeated scans",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 31,
      "time": "O(n²) worst",
      "space": "O(n) including result",
      "idea": "After sorting, extend each group when later intervals overlap its current end.",
      "timeWhy": "On disjoint intervals the inner loop never breaks at the first gap, so it still scans n−i−1 later intervals.",
      "spaceWhy": "Materialized result can store n pairs; typical sort stack O(log n).",
      "note": "Correct for sorted valid intervals, but scans unnecessary nonoverlapping entries after a gap.",
      "steps": [
        "Sort intervals lexicographically.",
        "Start with the current interval and inspect all later starts.",
        "On overlaps extend end and move outer i forward; store the merged group."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Sorted sweep — merge last group",
      "sourceName": "optimal",
      "start": 34,
      "end": 56,
      "time": "O(n log n)",
      "space": "O(n) including result",
      "idea": "Compare each sorted interval with the last merged group.",
      "timeWhy": "Sort dominates a linear merge pass and output.",
      "spaceWhy": "A reserved result of up to n intervals and typical logarithmic sort stack.",
      "note": "The reference streams merged intervals and therefore uses less extra memory.",
      "steps": [
        "Sort the intervals.",
        "Append when the last group ends before the new start.",
        "Otherwise extend the last group’s end to the maximum."
      ]
    }
  ],
  "arrays-merge-sorted-buffer": [
    {
      "id": "source-optimal",
      "name": "Backward merge — capacity contract mismatch",
      "sourceName": "optimal",
      "start": 4,
      "end": 18,
      "time": "O(m+n) (lesson input sizes)",
      "space": "O(1)",
      "idea": "Fill the destination from the end, avoiding overwrite of unconsumed original entries.",
      "timeWhy": "In the original function m is TOTAL destination length, so the loop and output are O(m); in the lesson with m valid first entries and nvalid second entries, total capacity is m+nvalid.",
      "spaceWhy": "Three indices with no extra array.",
      "note": "The original main reads m values into a vector of size m rather than allocating m+n, so it does not satisfy the lesson contract. If n>m the function can write at a negative index. The reference allocates the required buffer.",
      "steps": [
        "Treat m as capacity and m−n as the number of valid first-array values.",
        "Compare the largest remaining values and write to the destination’s last empty slot.",
        "Continue until all second-array values have been consumed."
      ]
    }
  ],
  "arrays-repeating-missing": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — test all candidates",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 19,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Determine each candidate’s occurrence count by scanning the array.",
      "timeWhy": "Up to n full scans.",
      "spaceWhy": "Two answer variables, one counter and indices.",
      "note": "",
      "steps": [
        "For every value 1..n count its occurrences.",
        "Record frequency two as repeating and zero as missing.",
        "Stop when both are known."
      ]
    },
    {
      "id": "source-better",
      "name": "Hash frequencies",
      "sourceName": "better",
      "start": 21,
      "end": 38,
      "time": "O(n) expected; O(n²) worst",
      "space": "O(n)",
      "idea": "Count values and then query the expected domain.",
      "timeWhy": "Two linear passes with average constant-time hash operations; worst collision behavior is quadratic.",
      "spaceWhy": "At most n domain keys; operator[] inserts absent values.",
      "note": "",
      "steps": [
        "Count every input in a hash map.",
        "Iterate candidate values 1..n.",
        "Extract the value with count two and the value with count zero."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Sum and squares — overflow bug",
      "sourceName": "optimal",
      "start": 48,
      "end": 72,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Use differences of sums and squared sums to solve for repeating and missing numbers.",
      "timeWhy": "One scan plus constant-time algebra.",
      "spaceWhy": "Scalar accumulators and equation terms.",
      "note": "The expected expressions n*(n+1) and n*(n+1)*(2*n+1) use int operands before conversion to long long. They can overflow. Q/D also assumes D≠0, guaranteed only for valid input.",
      "steps": [
        "Compute actual sum and square sum.",
        "Subtract the expected sums to get D=R−M and Q=R²−M².",
        "Use R=(D+Q/D)/2 and M=R−D."
      ]
    }
  ],
  "arrays-count-inversions": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — inversion pairs",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 15,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Check each pair i<j and count when a[i]>a[j].",
      "timeWhy": "There are n(n−1)/2 possible pairs.",
      "spaceWhy": "Two loop indices and a count.",
      "note": "The counter uses int; the maximum inversion count for n=100000 exceeds int.",
      "steps": [
        "Enumerate each earlier position i.",
        "Check every later position j.",
        "Count strict descents across the pair."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Merge sort — count cross inversions",
      "sourceName": "merged + optimal",
      "start": 18,
      "end": 64,
      "time": "O(n log n)",
      "space": "O(n) buffer + O(log n) stack",
      "idea": "Sort each half and count cross inversions while merging.",
      "timeWhy": "Each recursion level merges a total of O(n) values; the recursion has O(log n) levels.",
      "spaceWhy": "The largest temporary merge vector holds n elements; recursion depth is logarithmic.",
      "note": "The int counter and recursive return values can overflow for n=100000. Source mutates input; the reference uses wider counts.",
      "steps": [
        "Recursively solve both halves.",
        "During merge, if a[left]>a[right], count all remaining left entries (mid−left+1).",
        "Merge and copy the sorted interval back; return the total."
      ]
    }
  ],
  "arrays-reverse-pairs": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — reverse-pair condition",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 16,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Count all i<j for which a[i]>2*a[j].",
      "timeWhy": "At most n(n−1)/2 pair comparisons.",
      "spaceWhy": "Only two indices and count.",
      "note": "2*a[j] is int arithmetic and can overflow at the allowed bounds. The int pair counter can also overflow.",
      "steps": [
        "Try each earlier index i.",
        "For every later j compare a[i] with 2*a[j].",
        "Increment count on a strict match."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Merge sort — monotone cross-pair scan",
      "sourceName": "merge + reversePair + optimal",
      "start": 19,
      "end": 63,
      "time": "O(n log n)",
      "space": "O(n) buffer + O(log n) stack",
      "idea": "Sort both halves, count reverse pairs using sorted order, and merge.",
      "timeWhy": "Each level traverses each element O(1) times between counting and merging; O(log n) levels.",
      "spaceWhy": "Temporary merge vector of at most n values and logarithmic recursion stack.",
      "note": "2LL avoids multiplication overflow, but int counts/return values can still overflow for n=100000. Reference has 64-bit counters.",
      "steps": [
        "Solve the left and right halves recursively.",
        "For each left value advance right while a[i]>2LL*a[right], and add the number of matched right entries.",
        "Merge sorted halves and return accumulated count."
      ]
    }
  ],
  "arrays-max-product-subarray": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — incremental products",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 18,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Extend each fixed-start subarray using its running product.",
      "timeWhy": "There are n(n+1)/2 interval extensions, each multiplying once.",
      "spaceWhy": "Running product, maximum and indices.",
      "note": "long long products fit the lesson’s guarantee; maxProduct initialized to INT_MIN is adequate for its bounded individual entries.",
      "steps": [
        "Fix each start and initialize product to 1.",
        "Extend the end while multiplying by its value.",
        "Update maxProduct for every nonempty interval."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Prefix and suffix products — overflow caution",
      "sourceName": "optimal",
      "start": 20,
      "end": 38,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Scan products from both directions, restarting after zeros to handle negative parity.",
      "timeWhy": "Each iteration updates a prefix and suffix exactly once.",
      "spaceWhy": "Two running products and a maximum.",
      "note": "Uses int products although the lesson permits 64-bit products. The independent reference tracks both maximum and minimum ending products using long long.",
      "steps": [
        "Reset each running product to 1 after it becomes zero.",
        "Multiply prefix by a[i] and suffix by a[n−1−i].",
        "Update the maximum of both directional products."
      ]
    }
  ],
  "binary-search": [
    {
      "id": "source-iterative",
      "name": "Iterative binary search",
      "sourceName": "iterative",
      "start": 4,
      "end": 17,
      "time": "O(log(n+1))",
      "space": "O(1)",
      "idea": "Maintain the inclusive range that could contain the target.",
      "timeWhy": "Each unsuccessful comparison eliminates at least half of the remaining candidates; an immediate midpoint match takes one comparison.",
      "spaceWhy": "Two bounds, midpoint and input passed by reference.",
      "note": "Requires sorted input; (i+j)/2 fits the current lesson bounds, but i+(j−i)/2 is safer in general.",
      "steps": [
        "Initialize i=0 and j=n−1.",
        "Compare a[mid] with key; return mid on equality.",
        "Discard the lower half if a[mid]<key; otherwise discard the upper half.",
        "Return −1 when the interval is empty."
      ],
      "editorialIndex": 1
    },
    {
      "id": "source-recursive",
      "name": "Recursive binary search",
      "sourceName": "recursive",
      "start": 19,
      "end": 31,
      "time": "O(log(n+1))",
      "space": "O(log(n+1)) stack",
      "idea": "Solve the half that may still contain the target.",
      "timeWhy": "The recurrence T(n)=T(ceil(n/2))+O(1) has logarithmic depth.",
      "spaceWhy": "Each recursive call can create a constant-size stack frame. C++ does not guarantee tail-call elimination, despite the source comment SC O(1).",
      "note": "Caller must provide valid initial bounds; use the iterative method for constant auxiliary space.",
      "steps": [
        "Return −1 when i>j.",
        "Calculate the midpoint using i+(j−i)/2.",
        "Return mid on equality; otherwise recurse on [mid+1,j] or [i,mid−1]."
      ]
    }
  ],
  "bs-lower-bound": [
    {
      "id": "source-bruteforce",
      "name": "Linear boundary scan",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 13,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Scan sorted values for the first value at least the key.",
      "timeWhy": "At most n elements are checked, each in constant time.",
      "spaceWhy": "Only a loop index; input is not copied.",
      "note": "Requires a nondecreasing array. For n=0 the loop returns n.",
      "steps": [
        "Traverse from index 0.",
        "Return the first index satisfying a[i]>=key.",
        "If none qualifies, return n."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search — boundary index",
      "sourceName": "optimal",
      "start": 15,
      "end": 34,
      "time": "O(log(n+1))",
      "space": "O(1)",
      "idea": "Find the first value at least the key using a monotone predicate.",
      "timeWhy": "Each iteration halves the inclusive candidate range.",
      "spaceWhy": "Bounds, midpoint and saved boundary index are scalar variables.",
      "note": "Returning n represents the end insertion index, not a valid element.",
      "steps": [
        "Initialize the answer to n and bounds [0,n−1].",
        "When a[mid]>=key, save mid and search to its left.",
        "Otherwise search the right half.",
        "Return the saved index, or n if absent."
      ],
      "editorialIndex": 0
    },
    {
      "id": "source-stl",
      "name": "C++ STL — lower_bound",
      "sourceName": "STL",
      "start": 36,
      "end": 39,
      "time": "O(log(n+1))",
      "space": "O(1) typical library implementation",
      "idea": "Use std::lower_bound on a vector and convert its iterator to an index.",
      "timeWhy": "Random-access iterators permit logarithmic comparisons and iterator movement.",
      "spaceWhy": "Typical iterative implementation uses a constant number of iterators.",
      "note": "The source uses the full vector rather than its n parameter; they must agree.",
      "steps": [
        "Call lower_bound(begin,end,key).",
        "Subtract begin from the returned iterator.",
        "Print the index; end−begin equals n."
      ]
    }
  ],
  "bs-upper-bound": [
    {
      "id": "source-bruteforce",
      "name": "Linear boundary scan",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 13,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Scan sorted values for the first value strictly greater than the key.",
      "timeWhy": "At most n elements are checked, each in constant time.",
      "spaceWhy": "Only a loop index; input is not copied.",
      "note": "Requires a nondecreasing array. For n=0 the loop returns n.",
      "steps": [
        "Traverse from index 0.",
        "Return the first index satisfying a[i]>key.",
        "If none qualifies, return n."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search — boundary index",
      "sourceName": "optimal",
      "start": 15,
      "end": 34,
      "time": "O(log(n+1))",
      "space": "O(1)",
      "idea": "Find the first value strictly greater than the key using a monotone predicate.",
      "timeWhy": "Each iteration halves the inclusive candidate range.",
      "spaceWhy": "Bounds, midpoint and saved boundary index are scalar variables.",
      "note": "Returning n represents the end insertion index, not a valid element.",
      "steps": [
        "Initialize the answer to n and bounds [0,n−1].",
        "When a[mid]>key, save mid and search to its left.",
        "Otherwise search the right half.",
        "Return the saved index, or n if absent."
      ],
      "editorialIndex": 0
    },
    {
      "id": "source-stl",
      "name": "C++ STL — upper_bound",
      "sourceName": "STL",
      "start": 36,
      "end": 39,
      "time": "O(log(n+1))",
      "space": "O(1) typical library implementation",
      "idea": "Use std::upper_bound on a vector and convert its iterator to an index.",
      "timeWhy": "Random-access iterators permit logarithmic comparisons and iterator movement.",
      "spaceWhy": "Typical iterative implementation uses a constant number of iterators.",
      "note": "The source uses the full vector rather than its n parameter; they must agree.",
      "steps": [
        "Call upper_bound(begin,end,key).",
        "Subtract begin from the returned iterator.",
        "Print the index; end−begin equals n."
      ]
    }
  ],
  "bs-floor": [
    {
      "id": "source-bruteforce",
      "name": "Reverse scan — absent sentinel 0",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 13,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Search from the largest element down for a value no greater than key.",
      "timeWhy": "At most n comparisons.",
      "spaceWhy": "Loop index and referenced input.",
      "note": "The required absence marker is NONE. Returning 0 is ambiguous because zero may be a legitimate floor.",
      "steps": [
        "Start at index n−1.",
        "Return the first a[i]≤key while scanning backwards.",
        "Return 0 if no element qualifies."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search floor — absent sentinel 0",
      "sourceName": "optimal",
      "start": 15,
      "end": 34,
      "time": "O(log(n+1))",
      "space": "O(1)",
      "idea": "Track the greatest qualifying value while searching right.",
      "timeWhy": "Each comparison halves the candidate range.",
      "spaceWhy": "Bounds, midpoint and saved floor value.",
      "note": "Source returns 0 for absence, not NONE. A sentinel alone cannot distinguish a valid floor of zero.",
      "steps": [
        "Initialize saved floor to 0.",
        "If a[mid]≤key save its value and move left bound right.",
        "Otherwise move the right bound left.",
        "Return the saved value."
      ]
    },
    {
      "id": "source-stl",
      "name": "Upper bound and predecessor",
      "sourceName": "STL",
      "start": 36,
      "end": 45,
      "time": "O(log(n+1))",
      "space": "O(1) typical library implementation",
      "idea": "Find the first value greater than key; the previous iterator is the floor.",
      "timeWhy": "upper_bound on random-access vector has logarithmic comparisons, then one iterator decrement.",
      "spaceWhy": "Only a constant number of iterators.",
      "note": "Prints −1 instead of NONE for absence; −1 can also be a valid value.",
      "steps": [
        "Call upper_bound.",
        "If it equals begin, no floor exists.",
        "Otherwise decrement and print the value."
      ]
    }
  ],
  "bs-ceil": [
    {
      "id": "source-bruteforce",
      "name": "Linear ceiling scan",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 14,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Find the first element at least key.",
      "timeWhy": "At most n checks.",
      "spaceWhy": "One loop index and referenced input.",
      "note": "The lesson uses NONE for absence; −1 may be a legitimate ceiling.",
      "steps": [
        "Scan left to right.",
        "Return the first a[i]≥key.",
        "Return −1 if none exists."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search ceiling",
      "sourceName": "optimal",
      "start": 16,
      "end": 35,
      "time": "O(log(n+1))",
      "space": "O(1)",
      "idea": "Record a qualifying ceiling candidate and continue searching left.",
      "timeWhy": "The remaining range shrinks by roughly half per comparison.",
      "spaceWhy": "Only scalar bounds and saved value.",
      "note": "The original absence marker is −1 instead of NONE, ambiguous under signed input.",
      "steps": [
        "Initialize ceil_val to −1.",
        "On a[mid]≥key save its value and search left.",
        "Otherwise search right.",
        "Return the saved value."
      ]
    },
    {
      "id": "source-stl",
      "name": "Lower bound and dereference",
      "sourceName": "STL",
      "start": 37,
      "end": 44,
      "time": "O(log(n+1))",
      "space": "O(1) typical library implementation",
      "idea": "Use lower_bound to find the first admissible value.",
      "timeWhy": "Logarithmic comparisons on vector iterators and one dereference.",
      "spaceWhy": "A constant number of iterator variables.",
      "note": "Output marker differs from the required NONE.",
      "steps": [
        "Call lower_bound(begin,end,key).",
        "If it is end, print −1.",
        "Otherwise print the value at the iterator."
      ]
    }
  ],
  "bs-first-last": [
    {
      "id": "source-bruteforce",
      "name": "Linear first/last tracking — partial return",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 19,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Track both boundaries of matching entries.",
      "timeWhy": "One complete n-element scan.",
      "spaceWhy": "Two saved indices and loop index.",
      "note": "Computes both indices but returns only the first one; return last is commented out. Does not meet the pair-output contract.",
      "steps": [
        "Start first=last=−1.",
        "On every match set first if unset and always update last.",
        "As written, return only first."
      ]
    },
    {
      "id": "source-optimal",
      "name": "STL boundaries — partial return",
      "sourceName": "optimal",
      "start": 21,
      "end": 33,
      "time": "O(log(n+1))",
      "space": "O(1) typical library implementation",
      "idea": "Use lower_bound and upper_bound−1 to locate the occurrence range.",
      "timeWhy": "Two logarithmic boundary searches and a constant-time presence check.",
      "spaceWhy": "Two indices and typical constant-space iterator algorithms.",
      "note": "The source does not return/print last, even though it computes it. The practice reference emits both.",
      "steps": [
        "Calculate first=lower_bound index and last=upper_bound index−1.",
        "If no equality exists, set both to −1.",
        "As written, return only first."
      ]
    }
  ],
  "bs-count-occurrences": [
    {
      "id": "source-bruteforce",
      "name": "Linear first/last scan",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 21,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Locate both ends of the consecutive matching block.",
      "timeWhy": "All n elements are visited once.",
      "spaceWhy": "Two boundary indices and a loop variable.",
      "note": "Sorted input ensures equal values lie in one contiguous block.",
      "steps": [
        "Initialize first and last to −1.",
        "Set first on the first match and update last on every match.",
        "Return zero when absent; otherwise last−first+1."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Difference of STL bounds",
      "sourceName": "optimal",
      "start": 23,
      "end": 34,
      "time": "O(log(n+1))",
      "space": "O(1) typical library implementation",
      "idea": "The count equals the length of the half-open matching interval.",
      "timeWhy": "Two logarithmic binary searches.",
      "spaceWhy": "A constant number of indices and typical iterator state.",
      "note": "Requires sorted input and n matching vector length.",
      "steps": [
        "Find lower_bound and upper_bound, subtract one from the latter to get last.",
        "Check that the lower-bound element is the key.",
        "Return last−first+1, or zero if absent."
      ],
      "editorialIndex": 0
    }
  ],
  "bs-rotated-search": [
    {
      "id": "source-bruteforce",
      "name": "Linear target scan",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 15,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Check each rotated-array entry without using its ordering.",
      "timeWhy": "At most n comparisons before a match or exhaustion.",
      "spaceWhy": "One index, no extra container.",
      "note": "",
      "steps": [
        "Scan every index.",
        "Return the first matching index.",
        "Return −1 if absent."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search — identify sorted half",
      "sourceName": "optimal",
      "start": 17,
      "end": 46,
      "time": "O(log(n+1))",
      "space": "O(1)",
      "idea": "At least one half is sorted in a rotation of a distinct sorted array.",
      "timeWhy": "The midpoint is examined and one half eliminated each iteration.",
      "spaceWhy": "Three indices plus target.",
      "note": "Assumes distinct elements so equal endpoint values cannot hide the pivot.",
      "steps": [
        "Check a[mid] against key.",
        "If a[low]≤a[mid], test whether key belongs to the sorted left half.",
        "Otherwise test the sorted right half; keep only the eligible side.",
        "Return −1 if the range is exhausted."
      ],
      "editorialIndex": 0
    }
  ],
  "bs-rotated-duplicates": [
    {
      "id": "source-bruteforce",
      "name": "Linear membership scan",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 15,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Test each value, regardless of duplicates or rotation.",
      "timeWhy": "At most n equality comparisons.",
      "spaceWhy": "One index, input passed by reference.",
      "note": "Works with duplicates; caller must format true/false as YES/NO.",
      "steps": [
        "Traverse each array index.",
        "Return true on equality with key.",
        "Return false if no match occurs."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Source attempt — minimum instead of membership",
      "sourceName": "optimal",
      "start": 17,
      "end": 56,
      "time": "O(n) worst; O(log(n+1)) when every step halves",
      "space": "O(1)",
      "idea": "This source attempts to track a minimum and discard halves instead of finding the requested key.",
      "timeWhy": "When low/mid/high values coincide, only two endpoints are removed, allowing linear iterations. Other branches discard a half.",
      "spaceWhy": "Bounds, midpoint and running minimum.",
      "note": "Incorrect task: key is never used and the result is an integer rather than target membership. The reference checks key and handles indistinguishable halves.",
      "steps": [
        "Initialize minimum=INT_MAX.",
        "Update minimum with a[mid].",
        "When three endpoints agree, shrink both ends.",
        "Otherwise choose a half using minimum, then return minimum."
      ]
    }
  ],
  "bs-rotated-min": [
    {
      "id": "source-bruteforce",
      "name": "Linear minimum scan",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 12,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Find the least value without using rotation structure.",
      "timeWhy": "One comparison/update per element.",
      "spaceWhy": "A running minimum and index.",
      "note": "Requires nonempty input as in the lesson; works even with duplicates.",
      "steps": [
        "Initialize minimum=INT_MAX.",
        "For each value take the smaller of it and minimum.",
        "Return minimum."
      ]
    },
    {
      "id": "source-optimal1",
      "name": "Sorted-half minimum — distinct values only",
      "sourceName": "optimal1",
      "start": 14,
      "end": 36,
      "time": "O(log(n+1))",
      "space": "O(1)",
      "idea": "Record the smallest endpoint of a half identified as sorted, then discard it.",
      "timeWhy": "The source discards roughly half of the remaining interval each iteration.",
      "spaceWhy": "Only bounds, midpoint and best minimum.",
      "note": "Not correct for duplicates permitted by this lesson, e.g. [2,0,2,2,2,2] can hide the minimum in a half considered sorted. For distinct input the sorted-half rule works.",
      "steps": [
        "If a[low]≤a[mid], record a[low] and move low to mid+1.",
        "Otherwise record a[mid] and move high to mid−1.",
        "Repeat until the range empties; return the best value."
      ]
    },
    {
      "id": "source-optimal2",
      "name": "Sorted-range early exit — distinct values only",
      "sourceName": "optimal2",
      "start": 38,
      "end": 66,
      "time": "O(log(n+1)) worst; O(1) already sorted",
      "space": "O(1)",
      "idea": "Stop early if the remaining interval is already sorted; otherwise discard sorted halves.",
      "timeWhy": "Each nonterminal step halves the range; the early exit may finish instantly.",
      "spaceWhy": "A running minimum and three indices.",
      "note": "Equal ends do not prove a range is sorted with duplicates. Example [2,2,0,1,2] returns 2, not 0. Use the duplicate-aware source or reference.",
      "steps": [
        "If a[low]≤a[high], record a[low] and break.",
        "Otherwise determine which half appears sorted.",
        "Record its starting value and discard that half.",
        "Return the smallest recorded value."
      ]
    },
    {
      "id": "source-optimalduplicated",
      "name": "Duplicate-aware sorted-half search",
      "sourceName": "optimalDuplicated",
      "start": 68,
      "end": 99,
      "time": "O(n) worst; O(log(n+1)) for distinct input",
      "space": "O(1)",
      "idea": "Keep the smallest identified value and handle ambiguous equal endpoints before discarding halves.",
      "timeWhy": "Equal low/mid/high values may force linear endpoint shrinking; distinct values halve the search each step.",
      "spaceWhy": "Constant number of scalars, without an extra container.",
      "note": "Works for rotated nondecreasing arrays, including duplicates. Avoid promising a logarithmic worst-case bound.",
      "steps": [
        "If low/mid/high agree, record that value and shrink both ends.",
        "Otherwise identify a sorted half and record its smallest endpoint.",
        "Discard that half; repeat and return the best recorded minimum."
      ]
    }
  ],
  "bs-rotation-count": [
    {
      "id": "source-bruteforce",
      "name": "Linear minimum-index scan",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 16,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Find the position of the minimum in a rotation of a distinct sorted array.",
      "timeWhy": "Every element is compared once.",
      "spaceWhy": "Best value, answer index and loop index.",
      "note": "Requires nonempty array; duplicates can make a rotation index ambiguous, excluded by the lesson.",
      "steps": [
        "Initialize minimum to INT_MAX.",
        "If a[i]≤minimum, replace minimum and record i.",
        "Return the chosen index."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Sorted-half search — index bookkeeping bug",
      "sourceName": "optimal",
      "start": 19,
      "end": 51,
      "time": "O(log(n+1))",
      "space": "O(1)",
      "idea": "Attempt to locate the pivot by recording minima of sorted halves.",
      "timeWhy": "A half is discarded each iteration, or the loop exits on a sorted remainder.",
      "spaceWhy": "Only scalar bounds, minimum and index.",
      "note": "Incorrectly changes index even when the newly examined endpoint is larger than the saved minimum. [4,5,1,2,3] returns 0 rather than 2. Reference tracks the interval containing the minimum.",
      "steps": [
        "Check whether the remaining range appears sorted.",
        "Otherwise identify a sorted half and update minimum.",
        "The source assigns index unconditionally to that half’s first position.",
        "Return index."
      ]
    }
  ],
  "bs-single-sorted": [
    {
      "id": "source-bruteforce1",
      "name": "Neighbor scan — singleton bounds bug",
      "sourceName": "bruteForce1",
      "start": 4,
      "end": 17,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Inspect endpoints and neighbors to identify the value without a pair.",
      "timeWhy": "The loop can visit every interior index once.",
      "spaceWhy": "Only an index and referenced array.",
      "note": "Reads a[1] before the n==1 check; singleton-length input has an out-of-bounds read. Also has no fallback return for invalid input.",
      "steps": [
        "Check the first and last values against adjacent values.",
        "Scan interior elements for a value unequal to both neighbors.",
        "Return the singleton if found."
      ]
    },
    {
      "id": "source-bruteforce2",
      "name": "XOR cancellation",
      "sourceName": "bruteForce2",
      "start": 19,
      "end": 26,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Pairwise equal values cancel under XOR, leaving the singleton.",
      "timeWhy": "Exactly n XOR operations.",
      "spaceWhy": "One XOR accumulator and loop variable.",
      "note": "Works under the pairing guarantee, including n=1, but does not meet the requested logarithmic time.",
      "steps": [
        "Initialize xorr to zero.",
        "XOR every value into xorr.",
        "Return xorr."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Parity binary search — incorrect direction",
      "sourceName": "optimal",
      "start": 34,
      "end": 89,
      "time": "O(log(n+1))",
      "space": "O(1)",
      "idea": "Attempt to use pair-index parity to locate the unpaired value.",
      "timeWhy": "Preliminary endpoint checks take constant work; the loop discards half each time.",
      "spaceWhy": "Three indices and no copied input.",
      "note": "Before the singleton, an even index pairs with the NEXT value; source tests the opposite (even && != next) in its right-direction condition. [1,1,2,2,3,3,4,5,5] returns −1 instead of 4. Use the corrected reference.",
      "steps": [
        "Handle n=1 and singleton endpoints.",
        "At mid check whether it matches either neighbor.",
        "Use the source parity condition to choose a side, or return mid value if unpaired.",
        "Return −1 if the search fails."
      ]
    }
  ],
  "bs-peak": [
    {
      "id": "source-bruteforce",
      "name": "Neighbor scan — reversed endpoint guards",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 13,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Attempt to find an element greater than its adjacent values.",
      "timeWhy": "At most n iterations, ignoring undefined behavior caused by invalid access.",
      "spaceWhy": "A single loop index.",
      "note": "The guards are reversed: at i=0 (n>1) the expression reads a[i−1], and at i=n−1 it can read a[i+1]. This is undefined behavior. Use i==0 for the left neighbor and i==n−1 for the right.",
      "steps": [
        "Inspect each position.",
        "Test both neighbor inequalities using boundary guards.",
        "Return the first qualifying index."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search along slope",
      "sourceName": "optimal",
      "start": 15,
      "end": 38,
      "time": "O(log(n+1))",
      "space": "O(1)",
      "idea": "A rising slope locates a peak to the right; a falling slope locates one to the left.",
      "timeWhy": "Endpoint checks are constant time, and each interior comparison halves the range.",
      "spaceWhy": "Bounds, midpoint and referenced input.",
      "note": "Correct under unique strict peak and unequal adjacent entries.",
      "steps": [
        "Return index 0 for n=1 or a larger first value; check the last boundary likewise.",
        "Search only indices 1 through n−2.",
        "Return mid if it beats both neighbors.",
        "Otherwise follow the rising neighbor or continue left."
      ]
    }
  ],
  "bs-integer-sqrt": [
    {
      "id": "source-bruteforce",
      "name": "Growing candidate — zero and overflow caveats",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 14,
      "time": "O(√x+1) intended",
      "space": "O(1)",
      "idea": "Try successive roots until their squares exceed x.",
      "timeWhy": "For valid nonoverflowing arithmetic the early break occurs at floor(√x)+1; the scan is not linear in x except a looser upper bound.",
      "spaceWhy": "One answer and loop variable.",
      "note": "Returns 1 for x=0, not 0. int input and i*i cannot cover the 10^18 contract; multiplication can overflow even for some int inputs.",
      "steps": [
        "Initialize ans=1.",
        "For i from 1 onward compare i*i with n.",
        "Remember qualifying i, stop at the first excessive square."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search — integer input only",
      "sourceName": "optimal",
      "start": 16,
      "end": 35,
      "time": "O(log(x+1))",
      "space": "O(1)",
      "idea": "Find the last integer candidate whose square does not exceed x.",
      "timeWhy": "The search range 1..floor(x/2) halves each step.",
      "spaceWhy": "Two int bounds, long long midpoint and one answer.",
      "note": "long long multiplication is safe for the int input domain, but the function takes int n and therefore does not support the 10^18 lesson limit. Reference uses division to prevent 64-bit overflow.",
      "steps": [
        "Return zero for n=0.",
        "Search from 1 to n/2 with ans=1 for n=1.",
        "If mid²≤n update ans and search right, else search left.",
        "Return ans."
      ]
    }
  ],
  "bs-nth-root": [
    {
      "id": "source-bruteforce",
      "name": "Floating-point power scan",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 13,
      "time": "O(x+1) upper bound (fixed-precision pow)",
      "space": "O(1) typical scalar math",
      "idea": "Check roots from zero and stop after the first power larger than x.",
      "timeWhy": "At most x+1 calls to the fixed-precision math library; under exact nonoverflowing results the early break typically limits this to about x^(1/p)+2.",
      "spaceWhy": "Only loop index and computed power, ignoring library internals.",
      "note": "Floating-point rounding and out-of-range conversion to long long can invalidate comparisons. Input x is int, not the required 64-bit domain.",
      "steps": [
        "Try candidate i starting from zero.",
        "Compute pow(i,n), convert it to long long.",
        "Stop when power>x; return i on exact equality."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Power binary search — returns the wrong value",
      "sourceName": "optimal",
      "start": 15,
      "end": 35,
      "time": "O(p log(x+1))",
      "space": "O(1)",
      "idea": "Attempt exact root search using the monotonic increase of candidate^p.",
      "timeWhy": "The outer search halves the root range; each candidate multiplies up to p times.",
      "spaceWhy": "Bounds, midpoint, product and loop index.",
      "note": "Returns the computed power x instead of mid (e.g. x=27,p=3 returns 27). Starts at 1, so x=0 fails; int product may overflow before the guard. Reference uses checked 64-bit multiplication.",
      "steps": [
        "Search candidate mid in 1..m.",
        "Multiply mid into ans p times, stopping if ans>m.",
        "Move bounds according to comparison; on equality return ans as written."
      ]
    }
  ],
  "bs-koko": [
    {
      "id": "source-bruteforce",
      "name": "Enumerate eating speeds",
      "sourceName": "bruteForce",
      "start": 12,
      "end": 22,
      "time": "O(nU), U=max pile",
      "space": "O(1)",
      "idea": "Try every hourly speed from one to the largest pile.",
      "timeWhy": "Each candidate calls helper, which sums rounded-up divisions over n piles. At most U candidate speeds plus one maximum scan.",
      "spaceWhy": "Helper and outer scan use only scalar variables.",
      "note": "No impossible-case detection; if h<n the source returns U instead of −1. h is int although lesson h can reach 10^14.",
      "steps": [
        "Find the largest pile U.",
        "For each speed 1..U, sum ceil(pile/speed) in helper.",
        "Return the first speed requiring at most h hours.",
        "If no speed qualifies, source returns U."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 10
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search speed — infeasible sentinel",
      "sourceName": "optimal",
      "start": 24,
      "end": 43,
      "time": "O(n log(U+1)), U=max pile",
      "space": "O(1)",
      "idea": "Required hours decrease as speed increases; binary search first feasible speed.",
      "timeWhy": "Max scan takes O(n); at most O(log(U+1)) candidate speeds each call a linear helper.",
      "spaceWhy": "The sum of hours is long long, and only scalar search state is used.",
      "note": "If h<n no speed works and ans remains INT_MIN; expected −1. Also h is int, not the full lesson domain.",
      "steps": [
        "Set bounds 1..max pile and ans=INT_MIN.",
        "Use helper to sum ceil(pile/mid).",
        "If hours≤h record mid and search smaller speeds; otherwise increase speed.",
        "Return ans."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 10
        }
      ]
    }
  ],
  "bs-bouquets": [
    {
      "id": "source-bruteforce",
      "name": "Enumerate bloom days",
      "sourceName": "bruteForce",
      "start": 22,
      "end": 33,
      "time": "O(nW), W=maxDay−minDay+1",
      "space": "O(1)",
      "idea": "Try every possible day, counting nonoverlapping groups of k blooms.",
      "timeWhy": "Range width W bounds candidate days; each helper checks n flowers.",
      "spaceWhy": "Only a few counters and scalar day bounds.",
      "note": "Requires positive bouquet size k; the 64-bit impossibility check is correct.",
      "steps": [
        "Reject when m*k>n using 64-bit multiplication.",
        "Find the minimum and maximum bloom days.",
        "For each candidate day, helper counts consecutive eligible runs and adds floor(run/k).",
        "Return first day producing at least m bouquets."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 20
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search the first feasible day",
      "sourceName": "optimal",
      "start": 35,
      "end": 55,
      "time": "O(n log(W+1)), W=maxDay−minDay+1",
      "space": "O(1)",
      "idea": "More flowers are available on later days, so feasibility is monotone.",
      "timeWhy": "Min/max scan is linear and each logarithmic candidate calls a linear helper.",
      "spaceWhy": "Constant-size scalar counters and day bounds.",
      "note": "Correct for the lesson bounds; both helper and search share the original code.",
      "steps": [
        "Reject when m*k>n.",
        "Search between min and max bloom days.",
        "At each mid, count disjoint k-groups in consecutive runs; if at least m, record mid and search earlier.",
        "Otherwise search later; return earliest feasible day."
      ],
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 20
        }
      ]
    }
  ],
  "bs-smallest-divisor": [
    {
      "id": "source-bruteforce",
      "name": "Enumerate divisors",
      "sourceName": "bruteForce",
      "start": 12,
      "end": 22,
      "time": "O(nU), U=max value",
      "space": "O(1)",
      "idea": "Try divisors in increasing order until the rounded quotient sum fits the threshold.",
      "timeWhy": "At most U candidates; helper scans n values per candidate.",
      "spaceWhy": "No extra array; scalar counters only.",
      "note": "helper accumulates in int even though the sum can reach 10^14; out-of-range double-to-int conversion is unsafe. Use a 64-bit sum.",
      "steps": [
        "Find max input U.",
        "For divisors 1..U use helper to sum ceil(a[i]/d).",
        "Return first divisor whose sum is within threshold; otherwise −1."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 10
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search divisor — narrow sum",
      "sourceName": "optimal",
      "start": 24,
      "end": 44,
      "time": "O(n log(U+1)), U=max value",
      "space": "O(1)",
      "idea": "The rounded quotient sum is nonincreasing as divisor grows.",
      "timeWhy": "Each candidate invokes an O(n) helper, with O(log(U+1)) search iterations and one max scan.",
      "spaceWhy": "Bounds and scalar helper accumulator.",
      "note": "The initial infeasibility check is useful, but helper sum is int and may overflow/exceed its range. Reference uses wider arithmetic.",
      "steps": [
        "Reject when n>threshold.",
        "Search divisors 1..max value.",
        "If helper(mid)≤threshold record mid and search lower; otherwise move up.",
        "Return first feasible divisor."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 10
        }
      ]
    }
  ],
  "bs-ship-capacity": [
    {
      "id": "source-bruteforce",
      "name": "Enumerate contiguous capacities",
      "sourceName": "bruteForce",
      "start": 17,
      "end": 27,
      "time": "O(nW), W=sum−max+1",
      "space": "O(1)",
      "idea": "Try capacities from the largest package up to the total weight.",
      "timeWhy": "At most W iterations; both the repeated accumulate in the loop condition and helper each take O(n).",
      "spaceWhy": "Only sums and counters; original array by reference.",
      "note": "accumulate starts with int 0 and helper uses int sums; total weight may reach 10^14. Source also computes total repeatedly.",
      "steps": [
        "Find max package weight.",
        "For each candidate capacity, helper greedily opens a new day whenever the current package would exceed capacity.",
        "Return the first capacity needing at most the allowed days."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 15
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search capacity — narrow totals",
      "sourceName": "optimal",
      "start": 29,
      "end": 48,
      "time": "O(n log(W+1)), W=sum−max+1",
      "space": "O(1)",
      "idea": "Greedy required day count decreases with larger capacity, so search its first feasible value.",
      "timeWhy": "One max and sum scan, then logarithmically many linear helper calls.",
      "spaceWhy": "Only bounds, candidate capacity and scalar day-count state.",
      "note": "Uses int for total, capacity and running sum, which may overflow at lesson bounds; the reference uses 64-bit arithmetic.",
      "steps": [
        "Initialize low=max package and high=total weight.",
        "For mid, compute the greedy number of contiguous shipping days.",
        "Record feasible mid and search lower; otherwise increase lower bound.",
        "Return saved minimum capacity."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 15
        }
      ]
    }
  ],
  "bs-kth-missing": [
    {
      "id": "source-bruteforce",
      "name": "Scan and shift kth candidate",
      "sourceName": "bruteForce",
      "start": 14,
      "end": 21,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Start from k and shift the answer once for each present value at or below the candidate.",
      "timeWhy": "At most n comparisons/increments.",
      "spaceWhy": "A scalar candidate and index.",
      "note": "",
      "steps": [
        "Initialize candidate to k.",
        "For each sorted positive value, increment candidate when it is ≤candidate.",
        "Stop when later present values cannot affect that candidate.",
        "Return candidate."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search missing-count boundary",
      "sourceName": "optimal",
      "start": 23,
      "end": 38,
      "time": "O(log(n+1))",
      "space": "O(1)",
      "idea": "At index mid, a[mid]−(mid+1) is the number of missing positive integers before it.",
      "timeWhy": "That count is nondecreasing, so each step discards half.",
      "spaceWhy": "Bounds, midpoint and count only.",
      "note": "Assumes strictly increasing positive values as in the lesson.",
      "steps": [
        "Search indices 0..n−1.",
        "If missing count<k, move low right; otherwise move high left.",
        "When low crosses high return low+k; empty input returns k."
      ],
      "editorialIndex": 0
    }
  ],
  "bs-aggressive-cows": [
    {
      "id": "source-bruteforce",
      "name": "Enumerate minimum distances",
      "sourceName": "bruteForce",
      "start": 19,
      "end": 32,
      "time": "O(n log n+nD), D=max−min",
      "space": "O(log n) typical sort stack",
      "idea": "Sort stalls and try increasing feasible separations.",
      "timeWhy": "Sorting costs O(n log n); up to D distances each invoke a linear greedy helper.",
      "spaceWhy": "Helper uses scalar placement state; typical in-place sorting uses logarithmic stack.",
      "note": "Mutates input. Does not reject cows<2 as the lesson requires; for one cow it returns D when D>0.",
      "steps": [
        "Sort the stalls.",
        "For each distance from 1 through D, place cows greedily whenever the distance from last placement is large enough.",
        "Remember feasible distances and stop on the first infeasible distance."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 17
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search last feasible distance",
      "sourceName": "optimal",
      "start": 35,
      "end": 57,
      "time": "O(n log n+n log(D+1))",
      "space": "O(log n) typical sort stack",
      "idea": "The greedy placement count cannot increase as the required distance increases.",
      "timeWhy": "Sorting costs O(n log n), followed by O(log(D+1)) calls to the O(n) placement helper.",
      "spaceWhy": "No extra input vector; typical sort stack O(log n), greedy and search variables constant.",
      "note": "Requires valid cows count 2..n; source does not reject cows<2. The lesson allows negative coordinates; their bounded span fits int.",
      "steps": [
        "Sort stall coordinates and search distances 0..max−min.",
        "Greedily place the first cow, then the earliest next legal stall.",
        "If at least cows fit, save mid and try larger distances.",
        "Otherwise search smaller; return the largest feasible value."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 17
        }
      ]
    }
  ],
  "bs-book-allocation": [
    {
      "id": "source-bruteforce",
      "name": "Enumerate capacity — equality bug",
      "sourceName": "bruteForce",
      "start": 28,
      "end": 37,
      "time": "O(nW), W=sum−max+1",
      "space": "O(1)",
      "idea": "Try each maximum contiguous group sum and count greedy students.",
      "timeWhy": "The capacity interval has W integer candidates; helper scans n values per candidate, plus linear max and total scans.",
      "spaceWhy": "The greedy helper uses only a count and current group sum.",
      "note": "Greedy count may skip the requested group count: [1,1,1,1], k=3 has counts 4 at capacity 1 and 2 at capacity 2. Capacity 2 is feasible by splitting a group, yet this source returns −1. Sums/capacity also use int.",
      "steps": [
        "Find low=max element and high=total sum.",
        "For each capacity, greedily extend a group until the next value would exceed capacity.",
        "Return capacity only when helper reports exactly m, as the source does."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 12,
          "end": 25
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search minimum capacity — narrow totals",
      "sourceName": "optimal",
      "start": 41,
      "end": 60,
      "time": "O(n log(W+1)), W=sum−max+1",
      "space": "O(1)",
      "idea": "A capacity is feasible if the minimum greedy number of students is at most m.",
      "timeWhy": "Compute max and total in linear time; each logarithmic candidate uses the linear greedy helper.",
      "spaceWhy": "Only scalar bounds and current group sum/count.",
      "note": "The monotone feasibility test is correct: extra groups can be obtained by splitting without increasing the maximum. But capacity, accumulate and running sum use int, which may overflow at the lesson limits.",
      "steps": [
        "Reject m>n.",
        "Search capacities between max element and total sum.",
        "Use the helper to pack contiguous groups greedily.",
        "If required groups≤m, move high left; otherwise move low right. Return low."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 12,
          "end": 25
        }
      ]
    }
  ],
  "bs-split-largest-sum": [
    {
      "id": "source-bruteforce",
      "name": "Enumerate capacity — equality bug",
      "sourceName": "bruteForce",
      "start": 24,
      "end": 33,
      "time": "O(nW), W=sum−max+1",
      "space": "O(1)",
      "idea": "Try each maximum contiguous group sum and count greedy groups.",
      "timeWhy": "The capacity interval has W integer candidates; helper scans n values per candidate, plus linear max and total scans.",
      "spaceWhy": "The greedy helper uses only a count and current group sum.",
      "note": "Greedy count may skip the requested group count: [1,1,1,1], k=3 has counts 4 at capacity 1 and 2 at capacity 2. Capacity 2 is feasible by splitting a group, yet this source returns −1. Sums/capacity also use int.",
      "steps": [
        "Find low=max element and high=total sum.",
        "For each capacity, greedily extend a group until the next value would exceed capacity.",
        "Return capacity only when helper reports exactly k, as the source does."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 8,
          "end": 21
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search minimum capacity — narrow totals",
      "sourceName": "optimal",
      "start": 37,
      "end": 54,
      "time": "O(n log(W+1)), W=sum−max+1",
      "space": "O(1)",
      "idea": "A capacity is feasible if the minimum greedy number of groups is at most k.",
      "timeWhy": "Compute max and total in linear time; each logarithmic candidate uses the linear greedy helper.",
      "spaceWhy": "Only scalar bounds and current group sum/count.",
      "note": "The monotone feasibility test is correct: extra groups can be obtained by splitting without increasing the maximum. But capacity, accumulate and running sum use int, which may overflow at the lesson limits.",
      "steps": [
        "Reject k>n.",
        "Search capacities between max element and total sum.",
        "Use the helper to pack contiguous groups greedily.",
        "If required groups≤k, move high left; otherwise move low right. Return low."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 8,
          "end": 21
        }
      ]
    }
  ],
  "bs-painters-partition": [
    {
      "id": "source-bruteforce",
      "name": "Enumerate capacity — equality bug",
      "sourceName": "bruteForce",
      "start": 24,
      "end": 33,
      "time": "O(nW), W=sum−max+1",
      "space": "O(1)",
      "idea": "Try each maximum contiguous group sum and count greedy painters.",
      "timeWhy": "The capacity interval has W integer candidates; helper scans n values per candidate, plus linear max and total scans.",
      "spaceWhy": "The greedy helper uses only a count and current group sum.",
      "note": "Greedy count may skip the requested group count: [1,1,1,1], k=3 has counts 4 at capacity 1 and 2 at capacity 2. Capacity 2 is feasible by splitting a group, yet this source returns −1. Sums/capacity also use int.",
      "steps": [
        "Find low=max element and high=total sum.",
        "For each capacity, greedily extend a group until the next value would exceed capacity.",
        "Return capacity only when helper reports exactly k, as the source does."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 8,
          "end": 21
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary search minimum capacity — narrow totals",
      "sourceName": "optimal",
      "start": 37,
      "end": 55,
      "time": "O(n log(W+1)), W=sum−max+1",
      "space": "O(1)",
      "idea": "A capacity is feasible if the minimum greedy number of painters is at most k.",
      "timeWhy": "Compute max and total in linear time; each logarithmic candidate uses the linear greedy helper.",
      "spaceWhy": "Only scalar bounds and current group sum/count.",
      "note": "The monotone feasibility test is correct: extra groups can be obtained by splitting without increasing the maximum. But capacity, accumulate and running sum use int, which may overflow at the lesson limits.",
      "steps": [
        "Reject k>n.",
        "Search capacities between max element and total sum.",
        "Use the helper to pack contiguous groups greedily.",
        "If required groups≤k, move high left; otherwise move low right. Return low."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 8,
          "end": 21
        }
      ]
    }
  ],
  "bs-median-two-sorted": [
    {
      "id": "source-bruteforce",
      "name": "Merge into temporary vector",
      "sourceName": "bruteForce",
      "start": 4,
      "end": 39,
      "time": "O(n+m)",
      "space": "O(n+m)",
      "idea": "Merge two sorted arrays and read their central values.",
      "timeWhy": "Each input element is appended once, then median extraction is constant time.",
      "spaceWhy": "A combined vector of n+m values.",
      "note": "Requires at least one combined element. Prints default decimal formatting, not necessarily the required one decimal place.",
      "steps": [
        "Merge the smaller front element from both arrays.",
        "Append the remaining tail of either array.",
        "For odd length take the middle; for even length average the two central entries."
      ]
    },
    {
      "id": "source-better",
      "name": "Merge traversal — retain middle values",
      "sourceName": "better",
      "start": 42,
      "end": 86,
      "time": "O(n+m)",
      "space": "O(1)",
      "idea": "Traverse the two arrays in merge order without storing a merged vector.",
      "timeWhy": "The source traverses every element, including after the median positions.",
      "spaceWhy": "Two saved central values, pointers and a count.",
      "note": "Output uses default decimal formatting; sums of middle values fit the current ±10^9 bounds.",
      "steps": [
        "Compute the two central positions.",
        "During merge traversal update saved values when count reaches those positions.",
        "Continue over any remaining tail.",
        "Return/print the central value or their average."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Binary partition of the shorter array",
      "sourceName": "optimal",
      "start": 89,
      "end": 125,
      "time": "O(log(min(n,m)+1))",
      "space": "O(1)",
      "idea": "Partition both arrays so the left side contains the lower half and both cross-boundary inequalities hold.",
      "timeWhy": "Searching partition index in the shorter array takes logarithmic iterations; each checks four boundary values. At most one call swaps the input roles.",
      "spaceWhy": "Only bounds and four boundary values; one optional recursion frame.",
      "note": "Combined length must be positive. Return value is double; caller must format to one decimal. The lesson’s ±10^9 values keep the middle sum within int.",
      "steps": [
        "Swap array roles if the first array is longer.",
        "Choose cut mid1 and infer mid2 from total left length.",
        "Use INT_MIN/INT_MAX for missing boundaries.",
        "When l1≤r2 and l2≤r1 return the odd median or average; adjust cut otherwise."
      ],
      "editorialIndex": 0
    }
  ],
  "bs-kth-two-sorted": [
    {
      "id": "source-optimal",
      "name": "Binary partition — valid-rank assumption",
      "sourceName": "optimal",
      "start": 5,
      "end": 37,
      "time": "O(log(min(n,m)+1))",
      "space": "O(1)",
      "idea": "Partition with exactly k elements on the left; its largest element is the kth smallest.",
      "timeWhy": "Binary search over the feasible cuts of the shorter array; constant work per iteration.",
      "spaceWhy": "Only scalar cut/boundary state and at most one role-swapping call.",
      "note": "Valid only for 1≤k≤n+m. For k=0 it returns INT_MIN; excessive k returns −1, not NONE. Reference validates rank before partitioning.",
      "steps": [
        "Use the shorter array as the searched array.",
        "Restrict its cut to max(0,k−m)..min(k,n).",
        "Check cross-boundary order and return max(l1,l2) on validity.",
        "Otherwise move the cut left or right."
      ]
    }
  ],
  "bs-row-max-ones": [
    {
      "id": "source-bruteforce",
      "name": "Matrix scan — all-zero case bug",
      "sourceName": "bruteforce",
      "start": 5,
      "end": 23,
      "time": "O(nm)",
      "space": "O(1)",
      "idea": "Count ones row by row and track the earliest maximal row.",
      "timeWhy": "All nm cells are visited once.",
      "spaceWhy": "Running row sum, best count and row index.",
      "note": "For an all-zero matrix it records row 0 because 0>−1; the lesson requires −1. With positive maxima, strict updates retain the earliest row.",
      "steps": [
        "Initialize maxOnes and index to −1.",
        "For each row accumulate ones cell by cell.",
        "On strict improvement record the row index; return it."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Lower bound per row — all-zero case bug",
      "sourceName": "optimal",
      "start": 27,
      "end": 58,
      "time": "O(n log(m+1))",
      "space": "O(1)",
      "idea": "Since each row has zeros before ones, the first one determines its count.",
      "timeWhy": "Each of n rows performs a logarithmic search of m columns.",
      "spaceWhy": "Scalar row, bounds and best index.",
      "note": "maxOnes starts at −1, so an all-zero matrix still returns row 0. Initialize best count to zero and winning index to −1 for the required contract.",
      "steps": [
        "For each row find the first index containing one, defaulting to m.",
        "Compute ones=m−index.",
        "On strict improvement store the row. Return the winning index."
      ]
    }
  ],
  "bs-matrix-search": [
    {
      "id": "source-bruteforce",
      "name": "Scan all matrix cells",
      "sourceName": "bruteforce",
      "start": 8,
      "end": 15,
      "time": "O(nm)",
      "space": "O(1)",
      "idea": "Search each cell independently.",
      "timeWhy": "At most n*m comparisons irrespective of ordering.",
      "spaceWhy": "Two loop indices and referenced matrix.",
      "note": "",
      "steps": [
        "Visit rows in order.",
        "Visit all columns within each row.",
        "Return true on equality, otherwise false after every cell."
      ]
    },
    {
      "id": "source-better",
      "name": "Binary search each sorted row",
      "sourceName": "better",
      "start": 17,
      "end": 35,
      "time": "O(n log(m+1))",
      "space": "O(1) typical library implementation",
      "idea": "Each row is sorted, so search it by binary search.",
      "timeWhy": "n row searches, each logarithmic in row length.",
      "spaceWhy": "Typical binary_search uses constant iterator state; no row copies.",
      "note": "Works even without global row-major ordering if each row is sorted.",
      "steps": [
        "Iterate the rows.",
        "Run std::binary_search in the full current row.",
        "Return true on first match; false after all rows."
      ]
    },
    {
      "id": "source-optimal1",
      "name": "Flattened search — column-index bug",
      "sourceName": "optimal1",
      "start": 39,
      "end": 57,
      "time": "O(log(nm+1))",
      "space": "O(1)",
      "idea": "Attempt binary search over a virtual row-major array.",
      "timeWhy": "Each loop halves the index interval, ignoring invalid accesses.",
      "spaceWhy": "Only scalar bounds and row/column indices.",
      "note": "Column must be mid%m, not mid%2. For a one-column matrix it can access a nonexistent column; for more than two columns it can miss valid targets. The reference uses the correct formula.",
      "steps": [
        "Search flat indices 0..n*m−1.",
        "Convert mid to row=mid/m and, as written, col=mid%2.",
        "Compare the addressed value and move bounds."
      ]
    },
    {
      "id": "source-optimal2",
      "name": "Binary search row, then column",
      "sourceName": "optimal2",
      "start": 61,
      "end": 78,
      "time": "O(log(n+1)+log(m+1))",
      "space": "O(1) typical library implementation",
      "idea": "Use the disjoint row ranges of global row-major sorting to select a candidate row.",
      "timeWhy": "One logarithmic row search then at most one logarithmic within-row search.",
      "spaceWhy": "Scalar bounds and typical constant library iterator state.",
      "note": "Requires globally sorted row-major sequence (overlap at equal boundary values is harmless); it is not generally valid for Matrix Search II.",
      "steps": [
        "Search rows by comparing key to their first and last entries.",
        "When a row contains the target value within its endpoint range, run binary_search on that row.",
        "If the range is below or above the key, discard the corresponding half; otherwise return false when exhausted."
      ]
    }
  ],
  "bs-matrix-search-ii": [
    {
      "id": "source-bruteforce",
      "name": "Scan all cells",
      "sourceName": "bruteforce",
      "start": 8,
      "end": 15,
      "time": "O(nm)",
      "space": "O(1)",
      "idea": "Check every matrix element for target.",
      "timeWhy": "At most n*m comparisons.",
      "spaceWhy": "Two indices and referenced matrix.",
      "note": "",
      "steps": [
        "Iterate each row and column.",
        "Return true immediately when target matches.",
        "Return false if no cell matches."
      ]
    },
    {
      "id": "source-better",
      "name": "Binary search each sorted row",
      "sourceName": "better",
      "start": 17,
      "end": 35,
      "time": "O(n log(m+1))",
      "space": "O(1) typical library implementation",
      "idea": "Use the sorted order of each row independently.",
      "timeWhy": "At most n logarithmic vector searches.",
      "spaceWhy": "No copies; standard iterator search typically keeps constant state.",
      "note": "",
      "steps": [
        "Loop through rows.",
        "Use std::binary_search on each row.",
        "Stop on equality; otherwise exhaust all rows."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Top-right staircase elimination",
      "sourceName": "optimal",
      "start": 39,
      "end": 52,
      "time": "O(n+m)",
      "space": "O(1)",
      "idea": "Rows and columns are sorted, so each comparison rules out an entire row or column.",
      "timeWhy": "At each step row increases or col decreases; at most n+m−1 visited cells.",
      "spaceWhy": "Two indices only.",
      "note": "",
      "steps": [
        "Begin at the top-right corner.",
        "If cell equals target, return true.",
        "If cell is larger move left, otherwise move down.",
        "Return false when indices leave the matrix."
      ],
      "editorialIndex": 0
    }
  ],
  "bs-matrix-peak": [
    {
      "id": "source-optimal",
      "name": "Column binary search — negative-value sentinel bug",
      "sourceName": "optimal",
      "start": 23,
      "end": 44,
      "time": "O(n log(m+1))",
      "space": "O(1) excluding constant-size result",
      "idea": "Choose the maximum in a middle column, then follow a larger horizontal neighbor if present.",
      "timeWhy": "Each of logarithmically many column choices calls maxElement, which scans n rows.",
      "spaceWhy": "Scalar bounds and helper state; returned vector has two coordinates.",
      "note": "The helper starts maxi and inx at −1; if every value in the column is ≤−1, it returns row −1 and later indexing is undefined. Missing-neighbor value −1 is also invalid for signed matrices. Reference uses signed-safe boundaries.",
      "steps": [
        "Search middle column mid.",
        "Call maxElement to obtain the row of its largest value.",
        "Compare that cell with left/right neighbor, using −1 for missing neighbors as written.",
        "Return coordinates for a peak; otherwise move toward a larger neighbor."
      ],
      "helpers": [
        {
          "name": "maxElement",
          "start": 9,
          "end": 21
        }
      ]
    }
  ],
  "strings-remove-outer-parentheses": [
    {
      "id": "source-optimal",
      "name": "Depth counter — skip primitive boundaries",
      "sourceName": "optimal",
      "start": 5,
      "end": 20,
      "time": "O(n)",
      "space": "O(n) including input copy; O(1) working state excluding output/copy",
      "idea": "Track nesting depth; the outer opening raises depth from zero to one and the outer closing returns it to zero.",
      "timeWhy": "One scan of n characters with amortized constant-time append; copying the by-value argument and producing the result are linear.",
      "spaceWhy": "The depth counter is scalar, but the by-value string may copy n characters and the result can contain n−2 characters.",
      "note": "Requires a balanced parentheses-only input. An empty result is returned as an empty string; the practice wrapper prints NONE.",
      "steps": [
        "Start with depth 0 and an empty result.",
        "On an opening parenthesis increment depth, then append only if depth>1.",
        "On closing decrement depth, then append only if depth>0.",
        "Return the concatenation of all inner primitives."
      ],
      "editorialIndex": 0
    }
  ],
  "strings-reverse-words": [
    {
      "id": "source-better",
      "name": "Better — tokenize, reverse, join",
      "sourceName": "better",
      "start": 5,
      "end": 25,
      "time": "O(n)",
      "space": "O(n) including input copy, tokens and output",
      "idea": "Read words using stringstream; reverse the token order and rebuild with one separator.",
      "timeWhy": "Token extraction, vector reversal and amortized appends each total O(n) characters or token operations.",
      "spaceWhy": "The string argument, stream buffer, vector of words, and result collectively occupy O(n).",
      "note": "stringstream recognizes locale whitespace, not only ASCII spaces. It agrees with the lesson on allowed input; empty or all-space input returns an empty string.",
      "steps": [
        "Build a stringstream from the input.",
        "Extract successive whitespace-delimited words into a vector.",
        "Reverse the vector of words, not the individual characters.",
        "Append each word to the output, separating adjacent words with a single space."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — reverse and compact",
      "sourceName": "optimal",
      "start": 28,
      "end": 51,
      "time": "O(n)",
      "space": "O(n) including input copy; O(1) beyond mutable input",
      "idea": "Reverse all characters, then reverse individual words and compact them toward the beginning.",
      "timeWhy": "Whole reversal touches n characters; word scans, local reversals and compaction touch each character at most a constant number of times.",
      "spaceWhy": "The write cursor and scan indices are scalar. The original accepts string by value, so an lvalue call copies O(n); the returned buffer is the modified parameter.",
      "note": "Only literal ASCII spaces delimit words. Empty/all-space input returns an empty string; practice output uses NONE. The source comment O(1) excludes the input copy.",
      "steps": [
        "Reverse the whole string.",
        "Skip spaces until the start of a word; insert one separator after the first retained word.",
        "Find the end of the word and reverse the run in place.",
        "Copy the reversed word toward the write cursor and resize to the final length."
      ],
      "editorialIndex": 0
    }
  ],
  "strings-largest-odd": [
    {
      "id": "source-optimal",
      "name": "Backward scan — rightmost odd digit",
      "sourceName": "optimal",
      "start": 5,
      "end": 16,
      "time": "O(n)",
      "space": "O(n) including input copy and returned prefix",
      "idea": "Choose the latest odd endpoint and keep the entire prefix; under the no-leading-zero contract, it gives the largest possible odd number.",
      "timeWhy": "The reverse search checks at most n digits; constructing the prefix with substr can copy n characters.",
      "spaceWhy": "Aside from the input copy and result, only a scan index and empty string are needed.",
      "note": "Uses character-code parity rather than (s[i]−'0')%2. Correct for ASCII decimal digits; the practice code avoids assuming an even encoding of zero. Main prints no characters for absence, while practice prints NONE.",
      "steps": [
        "Start at the last character.",
        "Move left while the character code is even.",
        "At the first odd digit return s.substr(0,i+1).",
        "If no odd digit occurs return an empty string."
      ],
      "editorialIndex": 0
    }
  ],
  "strings-common-prefix": [
    {
      "id": "source-optimal",
      "name": "Sort and compare lexicographic endpoints",
      "sourceName": "optimal",
      "start": 5,
      "end": 17,
      "time": "O(n L log(n+1) + L) worst, L=max word length",
      "space": "O(log(n+1)) typical sort stack, O(L) result",
      "idea": "The minimum and maximum lexicographic strings enclose all others, so their shared prefix is the common prefix.",
      "timeWhy": "Sorting n strings takes O(n log(n+1)) comparisons, each O(L) worst case; the subsequent endpoint scan is O(L).",
      "spaceWhy": "The input vector is sorted in place; typical std::sort implementations use logarithmic stack space, and the result stores at most L characters.",
      "note": "Mutates the input and requires n>0 and n==strs.size(); n=0 accesses missing endpoints. The last sorted word cannot be a proper prefix of the first, so a shorter last word differs before its end. The original token-based main cannot read empty words; the reference handles them and avoids sorting.",
      "steps": [
        "Sort the vector lexicographically.",
        "Compare characters of the first and last words from index zero.",
        "Append equal characters until a mismatch or the first word ends.",
        "Return the accumulated common prefix."
      ]
    }
  ],
  "strings-isomorphic": [
    {
      "id": "source-optimal",
      "name": "Two-way hash mapping — missing length check",
      "sourceName": "optimal",
      "start": 5,
      "end": 18,
      "time": "O(n+m) with input copies; O(n) loop for valid equal lengths",
      "space": "O(n+m) including input copies; O(1) fixed byte alphabet",
      "idea": "Maintain a consistent mapping from each source character to its target and back.",
      "timeWhy": "Two mapping checks and updates per source character. Hash operations are expected constant time; at most 256 byte keys bound the map even with collisions. Copying s and t costs O(n+m).",
      "spaceWhy": "The two maps have bounded byte-alphabet size, but both string arguments are passed by value and can copy their entire contents.",
      "note": "No length comparison: s=\"a\", t=\"bc\" returns true; if t is sufficiently shorter, indexing past t.size() is undefined. Main reads tokens rather than full lines. The reference validates lengths and handles spaces.",
      "steps": [
        "Create two empty character maps.",
        "For each index in s check whether the forward map conflicts with t[i].",
        "Check the reverse map to prevent two distinct source characters mapping to one target.",
        "Store both directions; return true if all visited pairs agree."
      ]
    }
  ],
  "strings-rotation": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — construct every rotation",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 16,
      "time": "O(n+m) copies + O(n²) for equal length",
      "space": "O(n+m) including copies and temporary rotation",
      "idea": "Try every cyclic offset until the constructed string matches the goal.",
      "timeWhy": "For equal length n, there are n possible offsets; each construction and comparison costs up to O(n). Initial by-value copies cost O(n+m).",
      "spaceWhy": "Two copied input strings plus substrings and concatenated rotation take linear peak space.",
      "note": "Two empty strings incorrectly return false because no offset is visited. The original main does not read full lines.",
      "steps": [
        "Reject different lengths.",
        "For each offset i build s.substr(i)+s.substr(0,i).",
        "Compare the candidate with goal; return true on a match.",
        "Return false after exhausting all offsets."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Doubled string — library substring search",
      "sourceName": "optimal",
      "start": 19,
      "end": 29,
      "time": "O(n²) worst for naive find; no guaranteed linear bound",
      "space": "O(n+m) including copies and doubled string",
      "idea": "A length-n rotation is a contiguous window in two copies of the original string.",
      "timeWhy": "Constructing s+s costs O(n); std::string::find does not promise linear worst-case search. A naive implementation may compare O(n²) characters on repetitive inputs; by-value arguments copy O(n+m).",
      "spaceWhy": "The doubled string occupies 2n characters, and both input strings can be copied.",
      "note": "Converts size_t to int and relies on string::npos becoming negative in the failure case. This is not portable in older C++ modes; compare find directly to string::npos. The independent KMP reference guarantees linear matching.",
      "steps": [
        "Reject different lengths.",
        "Concatenate s with itself.",
        "Call find(goal) on the doubled string.",
        "Return whether the reported position is nonnegative."
      ]
    }
  ],
  "strings-anagram": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — sort both strings",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 14,
      "time": "O(n+m) copies + O(n log(n+1)) for equal length",
      "space": "O(n+m) including input copies; O(log(n+1)) typical sort stack",
      "idea": "Two equal-sized strings are anagrams exactly when their sorted character sequences are equal.",
      "timeWhy": "Both sorts take O(n log(n+1)) character comparisons; the equality test is linear.",
      "spaceWhy": "Both parameters are strings by value; sorting the local copies typically needs logarithmic stack space.",
      "note": "Supports printable ASCII at function level, including spaces and case distinctions. Original main reads only whitespace-delimited tokens.",
      "steps": [
        "Reject unequal lengths.",
        "Sort both local strings in ascending character order.",
        "Compare the entire sorted sequences and return the result."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — 26-letter frequency difference",
      "sourceName": "optimal",
      "start": 17,
      "end": 33,
      "time": "O(n+m) copies + O(n) for equal length",
      "space": "O(n+m) including input copies; O(1) fixed frequency table",
      "idea": "Use one counter per lowercase letter and cancel contributions of the two strings.",
      "timeWhy": "One scan over paired characters and 26 final checks; copies cost O(n+m).",
      "spaceWhy": "The 26-counter vector has constant size; two by-value string copies take linear memory.",
      "note": "Only lowercase a–z is safe. Uppercase, digits or spaces can produce out-of-bounds vector indices, so use the ASCII-safe practice reference for the full lesson contract.",
      "steps": [
        "Reject unequal lengths.",
        "Increment freq[s[i]−a] and decrement freq[t[i]−a] for every pair.",
        "Check all 26 counters; return false if any is nonzero.",
        "Return true if all counters cancel."
      ]
    }
  ],
  "strings-frequency-sort": [
    {
      "id": "source-optimal",
      "name": "Hash counts + sort distinct characters",
      "sourceName": "optimal",
      "start": 13,
      "end": 33,
      "time": "O(n+u log(u+1)) expected, u=distinct chars",
      "space": "O(u) + typical O(log(u+1)) sort stack, excluding O(n) output",
      "idea": "Count characters then sort only distinct entries by frequency; ties use ascending character value.",
      "timeWhy": "n hash increments expected O(n); copying u pairs costs O(u); sorting them needs O(u log(u+1)) constant-time comparator calls; append n output characters. The fixed ASCII alphabet bounds collision cost.",
      "spaceWhy": "Input is passed by reference; table and pair vector store u entries; result contains n characters.",
      "note": "Deterministic tie rule matches the lesson for ASCII letters and digits. The comparator is a shared helper and its O(1) work is included.",
      "steps": [
        "Count each character in an unordered_map.",
        "Copy the entries into a pair vector.",
        "Sort by descending count, breaking ties by ascending character via comparator.",
        "Append each character the number of times stored in its pair."
      ],
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "comparator",
          "start": 4,
          "end": 11
        }
      ]
    }
  ],
  "strings-parentheses-depth": [
    {
      "id": "source-optimal",
      "name": "Running and maximum depth",
      "sourceName": "optimal",
      "start": 5,
      "end": 17,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "The number of currently open parentheses is the difference between opening and closing counts in the scanned prefix.",
      "timeWhy": "Each character is processed once and each counter update is constant time.",
      "spaceWhy": "Input passed by reference; two scalar counters.",
      "note": "Function handles spaces and non-parenthesis characters, but original main reads only a token. Assumes balanced input and does not validate it.",
      "steps": [
        "Initialize current and maximum depth to zero.",
        "Increment for opening and decrement for closing parentheses.",
        "Leave depth unchanged for other symbols; update the maximum after each character.",
        "Return the largest observed depth."
      ],
      "editorialIndex": 0
    }
  ],
  "strings-roman-to-int": [
    {
      "id": "source-optimal",
      "name": "Right-to-left scan — consume subtractive pairs",
      "sourceName": "optimal",
      "start": 4,
      "end": 27,
      "time": "O(n)",
      "space": "O(n) including input copy; O(1) lookup and counters",
      "idea": "Read canonical numerals from the right and combine adjacent symbols when the current value exceeds the one on its left.",
      "timeWhy": "Every iteration consumes one or two symbols; the seven-key lookup is bounded and the input copy is linear.",
      "spaceWhy": "Seven-value map and scalar total use O(1); by-value argument can allocate O(n) characters.",
      "note": "Requires canonical uppercase Roman numerals from 1 to 3999. Invalid symbols may insert zero-valued map entries; arbitrary invalid syntax is not rejected. The independent reference uses a left-to-right comparison.",
      "steps": [
        "Initialize the seven Roman symbol values.",
        "Start at the rightmost symbol.",
        "If the previous symbol has smaller value, add the difference and skip that previous symbol.",
        "Otherwise add the current value; continue until all symbols are consumed."
      ]
    }
  ],
  "strings-atoi": [
    {
      "id": "source-optimal",
      "name": "Iterative decimal parse — platform-dependent long",
      "sourceName": "optimal",
      "start": 4,
      "end": 31,
      "time": "O(n)",
      "space": "O(n) including input copy; O(1) working state",
      "idea": "Skip spaces, read one sign, and accumulate decimal digits while checking signed 32-bit bounds.",
      "timeWhy": "The prefix is visited once; a clamp may stop the scan early, but copying the by-value string is O(n).",
      "spaceWhy": "Scalar index, sign and long accumulator; copied input takes O(n).",
      "note": "On Windows (LLP64), long is typically 32-bit. The multiply/add can overflow before the clamp, and −2147483648 requires magnitude 2147483648. On LP64 the bounded accumulator safely fits 64 bits. The original main uses cin >> s, so leading spaces and full-line behavior are not faithfully parsed. The reference checks before multiplication.",
      "steps": [
        "Skip leading literal spaces and return zero if the line ends.",
        "Consume one optional sign.",
        "While the next character is a digit, multiply the accumulator by 10 and add the digit.",
        "Check signed INT_MAX and INT_MIN after accumulation; clamp or apply the sign."
      ]
    }
  ],
  "strings-exact-k-distinct": [
    {
      "id": "source-optimal",
      "name": "Two sliding windows — count overflow and k=0 bug",
      "sourceName": "optimal",
      "start": 27,
      "end": 30,
      "time": "O(n) expected",
      "space": "O(n) including input copies; O(1) fixed alphabet",
      "idea": "Subtract the number of windows with at most k−1 distinct characters from the number with at most k.",
      "timeWhy": "In each helper call each pointer advances at most n times. Map operations are expected O(1) and its fixed alphabet bounds size. The outer and helper copies add linear work.",
      "spaceWhy": "The map uses at most 26 keys on valid input; copies of the outer and helper strings take O(n) peak space.",
      "note": "k=0 makes the second helper receive −1; comparing signed k with unsigned freq.size() converts −1 to a large value, so for \"abc\" the result is −6 instead of 0 on usual platforms. int overflow is possible from n=65536 (all one character); n=100000 has 5,000,050,000 intervals. Reference guards negative k and uses 64-bit counts.",
      "steps": [
        "Call atmostK(s,k) and atmostK(s,k−1).",
        "In each call expand the right endpoint and increment its frequency.",
        "Shrink from the left when distinct count exceeds the limit; remove zero counts.",
        "Count right−left+1 suffixes per endpoint and subtract the two totals."
      ],
      "helpers": [
        {
          "name": "atmostK",
          "start": 4,
          "end": 24
        }
      ]
    }
  ],
  "strings-beauty-sum": [
    {
      "id": "source-optimal",
      "name": "Incremental frequency map for every substring",
      "sourceName": "optimal",
      "start": 4,
      "end": 28,
      "time": "O(n² u), u≤26; O(n²) fixed alphabet",
      "space": "O(n) including input copy; O(u) frequency state",
      "idea": "For each starting index extend the substring one character at a time, maintaining frequencies and scanning present keys for extremes.",
      "timeWhy": "There are n(n+1)/2 intervals; each extension updates a hash entry and iterates at most u distinct characters. With fixed lowercase alphabet u≤26.",
      "spaceWhy": "One frequency map per start contains at most u keys; by-value argument may copy n characters.",
      "note": "The int total is safe under the current n≤500 bound (even n·n(n+1)/2 < 2³¹); larger general limits can overflow. The independent reference uses a fixed table and 64-bit total.",
      "steps": [
        "For each start index create a fresh empty map.",
        "Move the right index from the start through the end, updating the new character count.",
        "Scan only present keys to find minimum positive and maximum counts.",
        "Add max−min to the running sum."
      ]
    }
  ],
  "strings-longest-palindrome": [
    {
      "id": "source-optimal",
      "name": "Expand around odd and even centers",
      "sourceName": "optimal",
      "start": 15,
      "end": 36,
      "time": "O(n²)",
      "space": "O(1) auxiliary excluding returned substring",
      "idea": "Every palindrome has either a character center or a gap center; test both and keep the longest interval.",
      "timeWhy": "There are n character centers and n gap checks; each helper can expand O(n) times, for O(n²) worst case (all equal characters). Constructing the result is O(n).",
      "spaceWhy": "The input is referenced, indices and helper state are scalar, and no recursion/table is used. The returned substring may use O(n).",
      "note": "Strict improvement and ascending centers preserve the earliest start among equal-length palindromes. Empty input returns an empty substring, although the original main does not use full-line input; practice prints NONE.",
      "steps": [
        "For each center call helper(s,i,i) and helper(s,i,i+1).",
        "Expand while both endpoints are in range and equal; return the length of the final interval.",
        "If the larger length strictly exceeds the saved interval, compute its inclusive start/end.",
        "Return the original substring between the saved boundaries."
      ],
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 10
        }
      ]
    }
  ],
  "astr-min-parentheses-add": [
    {
      "id": "source-minaddtomakevalidstack",
      "name": "Stack — cancel pairs",
      "sourceName": "minAddToMakeValidStack",
      "start": 54,
      "end": 70,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Keep only unmatched parentheses in a stack.",
      "timeWhy": "Each character is read once and triggers one push or pop, each constant time.",
      "spaceWhy": "A sequence of n opens or closes leaves all n characters in the stack; input is referenced.",
      "note": "Only parentheses are valid inputs; the function correctly returns zero for an empty string.",
      "steps": [
        "Initialize an empty stack.",
        "For each close, pop if the top is an unmatched open.",
        "Otherwise push the current character.",
        "Return the number of unmatched parentheses."
      ],
      "editorialIndex": 1
    },
    {
      "id": "source-minaddtomakevalidoptimized",
      "name": "Optimal — two counters",
      "sourceName": "minAddToMakeValidOptimized",
      "start": 76,
      "end": 98,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Only the number of unmatched open and closing parentheses matters, not their actual storage.",
      "timeWhy": "One pass, constant work per character.",
      "spaceWhy": "Two integer counters; input is a const reference.",
      "note": "The model assumes only parentheses. For empty input both counters remain zero.",
      "steps": [
        "Count unmatched opens.",
        "On closing, consume a pending open if possible.",
        "If none exists, count a missing opening parenthesis.",
        "Return the sum of both counters."
      ],
      "editorialIndex": 2
    }
  ],
  "astr-count-and-say": [
    {
      "id": "source-countandsayrecursive",
      "name": "Recursive run-length encoding",
      "sourceName": "countAndSayRecursive",
      "start": 46,
      "end": 73,
      "time": "O(Σ Lᵢ, i=1…n)",
      "space": "O(n) stack + O(max Lᵢ) peak strings",
      "idea": "Generate the previous complete term and encode each maximal run to build the next.",
      "timeWhy": "Each term of length Lᵢ is scanned once to generate Lᵢ₊₁. Decimal count conversion and append work are proportional to output length; summing across levels gives the stated bound.",
      "spaceWhy": "n recursive frames are created; uncomputed outer frames do not store earlier completed terms. At any encoding stage only the previous and next terms are live, plus stack frames.",
      "note": "Requires n≥1; n=0 would recurse without reaching the base case. Express complexity in actual generated lengths rather than labeling exponential string storage as recursion stack.",
      "steps": [
        "Return \"1\" at n=1.",
        "Recursively obtain term n−1.",
        "Scan successive runs of equal digits and count each.",
        "Append decimal count then digit; return the encoded term."
      ],
      "editorialIndex": 0
    },
    {
      "id": "source-countandsayiterative",
      "name": "Rolling strings — iterative encoding",
      "sourceName": "countAndSayIterative",
      "start": 79,
      "end": 108,
      "time": "O(Σ Lᵢ, i=1…n)",
      "space": "O(max Lᵢ) peak strings",
      "idea": "Keep just the current complete term and the next term while encoding runs.",
      "timeWhy": "All term-generation scans and output appends sum to the generated lengths. The source assigns ans=res instead of swapping, adding another linear copy per term without changing asymptotic time.",
      "spaceWhy": "No recursion or full history table. Current and next terms occupy at most a constant multiple of the largest term.",
      "note": "Requires n≥1; n=0 returns \"1\", outside the stated contract. Unlike full-term table, only two term buffers are retained.",
      "steps": [
        "Initialize ans to \"1\".",
        "For each term from 2 to n, start an empty result.",
        "Identify maximal digit runs and append count then digit.",
        "Assign the result to ans and continue until the requested term."
      ],
      "editorialIndex": 2
    }
  ],
  "astr-substring-hash": [
    {
      "id": "source-isequal",
      "name": "Aligned polynomial prefix hashes — collision-prone",
      "sourceName": "isEqual",
      "start": 84,
      "end": 102,
      "time": "O(n+q) total; O(1) per query after preprocessing",
      "space": "O(n) preprocessing; O(1) per query",
      "idea": "Compare length and weighted substring sums after multiplying the earlier-position hash by the appropriate power of 31.",
      "timeWhy": "buildPower and buildPrefixHash each scan n entries. Each query uses two constant-time range extractions, a power alignment and one modular comparison.",
      "spaceWhy": "Two length-n arrays and scalar query state; computeHash is a related standalone demonstration, not a dependency of isEqual.",
      "note": "Hash equality is not proof of string equality: \"vemtjico\" and \"fmrvwwxk\" both hash to 619225862 at exponent zero; the original returns true for those unequal ranges. Nonempty lowercase input and valid range bounds required; global p and MOD are in Full original file. The practice reference verifies actual equality.",
      "steps": [
        "Precompute powers p^i and weighted prefix sums modulo 1,000,000,007.",
        "Reject intervals of different lengths.",
        "Extract each range via getHash using inclusive endpoints.",
        "Align exponents with the difference between start indices; compare modular residues."
      ],
      "helpers": [
        {
          "name": "buildPower",
          "start": 49,
          "end": 58
        },
        {
          "name": "buildPrefixHash",
          "start": 61,
          "end": 73
        },
        {
          "name": "getHash",
          "start": 76,
          "end": 81
        }
      ],
      "relatedUtilities": [
        {
          "name": "computeHash",
          "start": 35,
          "end": 46
        }
      ]
    }
  ],
  "astr-rabin-karp": [
    {
      "id": "source-search",
      "name": "Rabin–Karp — unverified single hash",
      "sourceName": "search",
      "start": 77,
      "end": 107,
      "time": "O(n+m)",
      "space": "O(n+m) auxiliary excluding output",
      "idea": "Compute weighted text and pattern prefix hashes and compare each window to the aligned pattern hash.",
      "timeWhy": "Preprocessing text/pattern/powers is linear. Only one constant-time hash comparison per legal start, not a literal character verification. Returning up to n matches adds linear work.",
      "spaceWhy": "Power and text/pattern prefix vectors occupy O(n+m); answer may contain O(n) indices.",
      "note": "No literal verification: pattern \"fmrvwwxk\" in text \"vemtjico\" incorrectly matches index 0. Empty pattern is not guarded (zero-length prefix allocation/indexing); use the exact practice reference. MOD is declared in the full file.",
      "steps": [
        "Return empty if the pattern is longer than the text.",
        "Build powers and prefix tables, then take the last pattern hash.",
        "Slide over every legal start, including overlapping windows.",
        "Align pattern hash to the start and append the index on residue equality."
      ],
      "helpers": [
        {
          "name": "getPower",
          "start": 40,
          "end": 50
        },
        {
          "name": "getPrefix",
          "start": 53,
          "end": 64
        },
        {
          "name": "getHash",
          "start": 67,
          "end": 71
        }
      ]
    }
  ],
  "astr-longest-duplicate-substring": [
    {
      "id": "source-longestdupsubstring",
      "name": "Binary search + verified hash buckets",
      "sourceName": "longestDupSubstring",
      "start": 115,
      "end": 147,
      "time": "O(n log n) expected hash work; O(n³ log n) loose worst-case upper bound with collisions",
      "space": "O(n) auxiliary including input copy and buckets, excluding output",
      "idea": "Binary search duplicate length; normalized hashes group equal-length windows, and actual comparisons decide equality.",
      "timeWhy": "For length L with W=n−L+1 windows, grouping is expected O(W), but up to O(W²) candidate comparisons of length L may occur with collisions. The logarithmic number of probes gives expected O(n log n) hash work and a loose O(n³ log n) worst bound, including pathological hash-table operations.",
      "spaceWhy": "Power/prefix tables, up to W stored start positions, local hash buckets and an input copy use O(n). Each check frees its map before the next.",
      "note": "Literal verification prevents false duplicate matches, but stopping at the first verified pair does not implement the lesson tie rule: \"cdcdabab\" returns \"cd\" instead of \"ab\". Empty input calls getPrefix on a zero-size vector. The reference uses deterministic suffix ranks and LCP; MOD/p are full-file globals.",
      "steps": [
        "Precompute modular powers and prefix hashes.",
        "Binary search lengths 1 through n−1.",
        "For each length, normalize hashes to a common exponent, compare exact characters against earlier positions in the bucket, and return on first duplicate.",
        "On a match remember its start/length and search larger; otherwise search smaller.",
        "Return the saved substring, or empty if absent."
      ],
      "helpers": [
        {
          "name": "getPower",
          "start": 49,
          "end": 58
        },
        {
          "name": "getPrefix",
          "start": 61,
          "end": 71
        },
        {
          "name": "getHash",
          "start": 74,
          "end": 77
        },
        {
          "name": "check",
          "start": 80,
          "end": 109
        }
      ]
    }
  ],
  "astr-repeated-string-match": [
    {
      "id": "source-repeatedstringmatch",
      "name": "Two repeat counts + verified rolling hashes",
      "sourceName": "repeatedStringMatch",
      "start": 81,
      "end": 129,
      "time": "O(n+m) hash work; O(n+m+nm) worst with verification",
      "space": "O(n+m) including input copies and repeated text",
      "idea": "The first feasible repeat count is ceil(m/n) or one larger; each periodic occurrence has a representative starting in the first period.",
      "timeWhy": "At most two attempts create strings of length at most m+2n. Building power/prefix arrays and hash comparisons is O(n+m); there are O(n) legal starts across attempts, each potentially triggering O(m) literal comparison.",
      "spaceWhy": "Input arguments are copied; repeated text and each attempt’s power and prefix vectors total O(n+m) peak.",
      "note": "Correct for nonempty lowercase strings. Empty a divides by zero; empty b constructs empty prefix data and indexes it. Practice defines empty b as zero copies and empty a with nonempty b as impossible. MOD/p are in the full file.",
      "steps": [
        "Compute ceil(m/n) and build that many copies of a.",
        "For each of at most two candidate repeat counts, precompute both text and pattern prefix hashes and powers.",
        "Align the pattern hash at every legal start and verify any matching residue using text.compare.",
        "Return the current repeat count on an exact match; otherwise append one copy and try again.",
        "Return −1 if both attempts fail."
      ],
      "helpers": [
        {
          "name": "getPower",
          "start": 44,
          "end": 53
        },
        {
          "name": "getPrefix",
          "start": 56,
          "end": 68
        },
        {
          "name": "getHash",
          "start": 71,
          "end": 75
        }
      ]
    }
  ],
  "astr-happy-prefix-hash": [
    {
      "id": "source-longestprefixhashing",
      "name": "Verified polynomial hashes — descending border lengths",
      "sourceName": "longestPrefixHashing",
      "start": 73,
      "end": 98,
      "time": "O(n) hash work; O(n²) worst with literal verification",
      "space": "O(n) including input copy and tables",
      "idea": "Try proper prefix lengths from largest to smallest, using aligned hashes as a filter and exact equality as confirmation.",
      "timeWhy": "Power and prefix tables take O(n). There are n−1 lengths with constant-time hash comparisons; each hash match may require up to O(n) literal comparisons.",
      "spaceWhy": "Two linear-sized tables, by-value string and at most a linear result; loop state is constant.",
      "note": "Verification avoids hash-collision false positives. It permits a deterministic answer, but not a deterministic linear worst-case runtime. MOD and p are defined in the full file.",
      "steps": [
        "For length at most one return empty.",
        "Build powers and prefix hash data.",
        "Scan proper border lengths from n−1 down to 1, extract prefix and suffix hashes, and align exponents.",
        "On matching residues verify exact equality before returning the prefix.",
        "Return empty if no border matches."
      ],
      "editorialIndex": 2,
      "helpers": [
        {
          "name": "getPower",
          "start": 44,
          "end": 53
        },
        {
          "name": "getPrefixHash",
          "start": 55,
          "end": 66
        },
        {
          "name": "getHash",
          "start": 68,
          "end": 71
        }
      ]
    },
    {
      "id": "source-longestprefixkmp",
      "name": "Optimal — deterministic prefix function",
      "sourceName": "longestPrefixKMP",
      "start": 104,
      "end": 136,
      "time": "O(n)",
      "space": "O(n) including input copy and LPS",
      "idea": "The final LPS entry is the longest proper prefix that is also a suffix of the whole string.",
      "timeWhy": "i advances at most n times; len decreases only by previous-border fallback, bounded by the number of earlier increases. Hence preprocessing and substring construction are linear.",
      "spaceWhy": "Length-n LPS table, copy of the input string and returned prefix.",
      "note": "No hash comparison or collision risk. Overlapping prefix/suffix is valid; a full-string border is never recorded.",
      "steps": [
        "Return empty for n≤1.",
        "Initialize LPS to zeros and scan from index 1.",
        "Extend len on matching symbols; on mismatch follow lps[len−1] or advance with zero.",
        "Return the prefix of length lps[n−1]."
      ],
      "editorialIndex": 1
    }
  ],
  "astr-distinct-echo-substrings": [
    {
      "id": "source-distinctechosubstrings",
      "name": "Verified halves + single-hash deduplication",
      "sourceName": "distinctEchoSubstrings",
      "start": 81,
      "end": 121,
      "time": "O(n²) expected hash work; O(n³) literal verification upper bound; O(n⁴) loose pathological set bound",
      "space": "O(n²) upper bound incl. set; O(n) prefix data and input copy",
      "idea": "Test every even window; verify equal halves, then insert normalized whole-window hash into a set.",
      "timeWhy": "There are O(n²) windows and O(1) rolling-hash work per window. Each candidate may require a linear literal half comparison, producing O(n³) upper bound. For an adversarial unordered_set operation, a loose O(n²)-per-insertion bound gives O(n⁴).",
      "spaceWhy": "Prefix and power arrays plus input copy are linear; the set can store no more hashes than the O(n²) candidate windows.",
      "note": "Half verification is exact but deduplication by hash alone merges distinct strings. For \"vemtjicovemtjicofmrvwwxkfmrvwwxk\" the source returns 2 although 3 distinct echoes exist. Empty input indexes an empty prefix table. Use exact rank pairs in the reference. MOD/p are full-file globals.",
      "steps": [
        "Build powers and weighted prefix hashes.",
        "Enumerate even window lengths and all starts.",
        "Extract both half hashes and align the left by multiplying by p^half.",
        "Verify actual half equality whenever the hashes match.",
        "Normalize the whole-window hash to a common exponent and insert it in the set; return set size."
      ],
      "helpers": [
        {
          "name": "getPower",
          "start": 47,
          "end": 56
        },
        {
          "name": "getPrefix",
          "start": 59,
          "end": 69
        },
        {
          "name": "getHash",
          "start": 72,
          "end": 75
        }
      ]
    }
  ],
  "astr-z-function": [
    {
      "id": "source-zfunction",
      "name": "Inclusive Z-box algorithm",
      "sourceName": "zFunction",
      "start": 31,
      "end": 58,
      "time": "O(n)",
      "space": "O(n) including input copy and output; O(1) loop state",
      "idea": "Reuse the rightmost interval [L,R] known to match the prefix, then extend it only when necessary.",
      "timeWhy": "The seed inside the box is computed in O(1). Successful extension beyond the known right boundary advances R, which can increase only n times; at most one failing comparison occurs per position.",
      "spaceWhy": "Z has n entries and the by-value input can copy n characters; the two boundaries and indices are scalar.",
      "note": "This source uses inclusive intervals; the authored reference uses equivalent half-open intervals. Empty input returns an empty vector.",
      "steps": [
        "Initialize Z entries to zero and L=R=0.",
        "For each i>0 inside the current box, seed Z[i] with min(Z[i−L],R−i+1).",
        "Compare characters beyond the seeded match until mismatch or end.",
        "If i+Z[i]−1 extends past R, replace L and R.",
        "Return Z with Z[0]=0 for nonempty input."
      ],
      "editorialIndex": 2
    }
  ],
  "astr-kmp": [
    {
      "id": "source-kmp",
      "name": "KMP — all matches including overlaps",
      "sourceName": "KMP",
      "start": 71,
      "end": 113,
      "time": "O(n+m)",
      "space": "O(m) auxiliary excluding output",
      "idea": "Failure links reuse the longest proper prefix that also matches the already scanned text suffix.",
      "timeWhy": "Building LPS is amortized O(m): scan position grows, matched prefix decreases only after prior increases. Search similarly advances text or decreases j, so O(n); up to n matches are output.",
      "spaceWhy": "Pattern and text are const references, LPS needs m integers, and output may need O(n).",
      "note": "Source handles empty text/pattern and overlapping matches exactly as specified.",
      "steps": [
        "Return {0} for an empty pattern.",
        "Build LPS for pattern by extending matching prefixes or falling back to prior borders.",
        "Scan text and advance both pointers when characters agree.",
        "On full match append i−j and reset j to lps[j−1] to preserve overlaps.",
        "On mismatch fall back via LPS if j>0; otherwise advance i."
      ],
      "editorialIndex": 2,
      "helpers": [
        {
          "name": "buildLPS",
          "start": 38,
          "end": 65
        }
      ]
    }
  ],
  "astr-first-occurrence": [
    {
      "id": "source-strstr",
      "name": "KMP — return first occurrence",
      "sourceName": "strStr",
      "start": 75,
      "end": 120,
      "time": "O(n+m)",
      "space": "O(n+m) including copies; O(m) LPS table",
      "idea": "Use failure links to find the earliest matching needle, then stop.",
      "timeWhy": "Build LPS in amortized O(m); the text pointer never moves backward and fallback decreases j, so the search takes O(n) worst case. By-value argument copies are linear.",
      "spaceWhy": "Both strings are value parameters; their copies require O(n+m). LPS is O(m) and other state constant.",
      "note": "Even if the match occurs early, copying haystack and needle on an lvalue call can still take O(n+m) work.",
      "steps": [
        "Return zero for empty needle.",
        "Build the LPS table for needle.",
        "Scan haystack with text and pattern pointers; advance on equality and follow failure links on mismatch.",
        "When j reaches m, record i−j and break immediately.",
        "Return the recorded index or −1."
      ],
      "editorialIndex": 2,
      "helpers": [
        {
          "name": "buildLPS",
          "start": 44,
          "end": 69
        }
      ]
    }
  ],
  "astr-repeated-substring-pattern": [
    {
      "id": "source-repeatedsubstringpattern",
      "name": "LPS — period divisibility",
      "sourceName": "repeatedSubstringPattern",
      "start": 76,
      "end": 90,
      "time": "O(n)",
      "space": "O(n) including input copy and LPS",
      "idea": "If the final longest proper border has length b, the shortest candidate period is n−b. The whole string is a repetition exactly when b>0 and the period divides n.",
      "timeWhy": "LPS uses amortized linear time, followed by constant-time checks; copying the argument is linear.",
      "spaceWhy": "Input string copy and length-n LPS vector; no additional large structures.",
      "note": "The original lacks an n=0 guard: lps[n−1] indexes an empty vector. For nonempty input the formula is valid. The practice reference returns false for empty input.",
      "steps": [
        "Build LPS for the string.",
        "Read the final border length from lps[n−1].",
        "Reject a zero-length border.",
        "Return whether n is divisible by n−largest."
      ],
      "helpers": [
        {
          "name": "buildLPS",
          "start": 45,
          "end": 70
        }
      ]
    }
  ],
  "astr-shortest-palindrome": [
    {
      "id": "source-shortestpalindrome",
      "name": "KMP — longest palindromic prefix",
      "sourceName": "shortestPalindrome",
      "start": 75,
      "end": 99,
      "time": "O(n)",
      "space": "O(n) including input copy, joined string, LPS and output",
      "idea": "A longest palindromic prefix can be preserved; reverse the remaining suffix and prepend it to minimize additions.",
      "timeWhy": "Reverse, concatenate, build LPS over 2n+1 symbols, slice, reverse and join all take linear time. LPS fallback is amortized linear.",
      "spaceWhy": "Input copy, reverse, combined string, LPS and suffix/result occupy O(n) total peak.",
      "note": "The separator # must not occur in s; lowercase-only input guarantees this. An empty input returns an empty string; practice prints EMPTY.",
      "steps": [
        "Return s for n≤1.",
        "Build rev=reverse(s) and combined=s+# +rev.",
        "Build LPS of combined; the last entry measures the longest palindromic prefix.",
        "Extract the suffix after that length and reverse it.",
        "Prepend the reversed suffix to s."
      ],
      "editorialIndex": 2,
      "helpers": [
        {
          "name": "buildLPS",
          "start": 44,
          "end": 69
        }
      ]
    }
  ],
  "astr-happy-prefix-lps": [
    {
      "id": "source-longestprefix",
      "name": "Optimal — direct LPS construction",
      "sourceName": "longestPrefix",
      "start": 45,
      "end": 78,
      "time": "O(n)",
      "space": "O(n) including input copy and LPS",
      "idea": "The last LPS entry measures the longest proper border, so no separate search is needed.",
      "timeWhy": "A successful extension advances i and increases len. Mismatch fallback decreases len, bounded by prior increases; a zero-len mismatch advances i. Substring creation is also linear.",
      "spaceWhy": "An n-element LPS vector and copied input string; returned prefix at most n−1 characters.",
      "note": "Correct on empty, singleton, periodic and nonperiodic lowercase strings; overlap is allowed.",
      "steps": [
        "Return empty if n=0.",
        "Initialize the zero-filled LPS array and start scanning at i=1.",
        "On a match extend len, save it and advance.",
        "On mismatch with len>0 fall back to lps[len−1]; otherwise advance.",
        "Return s.substr(0,lps[n−1])."
      ],
      "editorialIndex": 2
    }
  ],
  "astr-count-palindromic-subsequences-5": [
    {
      "id": "source-countpalindromes",
      "name": "Pick/skip — four-dimensional memoization",
      "sourceName": "countPalindromes",
      "start": 87,
      "end": 101,
      "time": "O(n·6·11²)",
      "space": "O(n·6·11²) table + O(n) recursion stack",
      "idea": "Remember the first two selected digits; the remaining positions must follow the pattern a b x b a.",
      "timeWhy": "The full table has n×6×11×11 cells, and each reachable subproblem has at most two transitions with constant modular work. Initializing the full nested table also costs O(n·6·11²).",
      "spaceWhy": "726n int entries plus substantial nested-vector allocation metadata; a skip chain can recurse n levels. For n=10,000 the integer cells alone occupy 29,040,000 bytes with 4-byte int, before vector overhead and stack.",
      "note": "Correct digit-state recurrence, but nested allocation and recursion depth can be expensive at the upper limit. Pair-counter reference is iterative and uses fixed-size tables. MOD is a full-file global.",
      "steps": [
        "Allocate dp[index][remaining][first][second] with −1, using digit 10 as not-yet-selected sentinel.",
        "Call helper at index zero with five positions remaining.",
        "Return 1 when all positions are picked or 0 when the string ends first.",
        "Always branch on skip; take freely for first, second and middle positions, then require second and first respectively for the last two.",
        "Memoize and return the count modulo 1,000,000,007."
      ],
      "editorialIndex": 1,
      "helpers": [
        {
          "name": "helper",
          "start": 34,
          "end": 81
        }
      ]
    }
  ],
  "ll-node": [
    {
      "id": "source-node",
      "name": "Singly linked Node definition",
      "sourceName": "Node",
      "start": 4,
      "end": 19,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Store a value and a pointer to the next node.",
      "timeWhy": "Each constructor performs a constant number of assignments.",
      "spaceWhy": "One node stores an integer and one pointer.",
      "note": "Original driver prints a process-specific address and allocates a node without deleting it. Practice uses stable data/NULL output and releases allocation.",
      "steps": [
        "Declare data and next fields.",
        "The two-argument constructor initializes both fields from arguments.",
        "The one-argument constructor assigns data and null next."
      ],
      "editorialIndex": 0,
      "sourceKind": "definition"
    }
  ],
  "ll2-dll-node": [
    {
      "id": "source-node",
      "name": "Doubly linked Node definition",
      "sourceName": "Node",
      "start": 4,
      "end": 22,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "A node stores both predecessor and successor links.",
      "timeWhy": "A constant number of field assignments.",
      "spaceWhy": "One integer and two pointer fields, irrespective of list length.",
      "note": "Original demo prints only data; the reference verifies both null links and frees the allocated node.",
      "steps": [
        "Declare data, prev and next.",
        "The three-argument constructor stores supplied neighbors.",
        "The one-argument constructor sets both links to null."
      ],
      "editorialIndex": 0,
      "sourceKind": "definition"
    }
  ],
  "ll-array-to-list": [
    {
      "id": "source-convertarrtolist",
      "name": "Append using a tail pointer",
      "sourceName": "convertArrToList",
      "start": 21,
      "end": 34,
      "time": "O(n)",
      "space": "O(n) constructed nodes; O(1) auxiliary",
      "idea": "Create one node per array element in the original order.",
      "timeWhy": "n allocations and constant work to connect each node; no repeated traversal.",
      "spaceWhy": "n new nodes are the output. Only the current tail and new node pointers are working state.",
      "note": "The source unconditionally reads arr[0], so empty input is undefined. The independent reference safely starts with a null head.",
      "steps": [
        "Allocate the head from arr[0].",
        "Maintain a pointer to the current tail.",
        "For every remaining array value allocate a node and link it after the tail.",
        "Advance the tail and return head."
      ]
    }
  ],
  "ll2-array-to-dll": [
    {
      "id": "source-convertarrtodll",
      "name": "Append using a tail pointer",
      "sourceName": "convertArrToDLL",
      "start": 24,
      "end": 34,
      "time": "O(n)",
      "space": "O(n) constructed nodes; O(1) auxiliary",
      "idea": "Create one node per array element in the original order.",
      "timeWhy": "n allocations and constant work to connect each node; no repeated traversal.",
      "spaceWhy": "n new nodes are the output. Only the current tail and new node pointers are working state.",
      "note": "The source unconditionally reads arr[0], so empty input is undefined. The independent reference safely starts with a null head.",
      "steps": [
        "Allocate the head from arr[0].",
        "Maintain a pointer to the current tail.",
        "For every remaining array value allocate a node and link it after the tail. Set its prev to the previous tail.",
        "Advance the tail and return head."
      ]
    }
  ],
  "ll-length": [
    {
      "id": "source-lengthoflist",
      "name": "Linear node count",
      "sourceName": "lengthOfList",
      "start": 36,
      "end": 45,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Count each node once by following next links until null.",
      "timeWhy": "A traversal of n nodes with constant work per node.",
      "spaceWhy": "A cursor and counter; the demo list-building utility is not part of this cost.",
      "note": "Function accepts a null head. The original demo builder reads arr[0] unconditionally; the reference constructs empty lists safely.",
      "steps": [
        "Initialize count to zero.",
        "Traverse from the supplied head while the pointer is nonnull.",
        "Increment count, advance next, then return count."
      ],
      "editorialIndex": 0,
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 21,
          "end": 34
        }
      ]
    }
  ],
  "ll-search": [
    {
      "id": "source-checkinlist",
      "name": "Linear value search",
      "sourceName": "checkInList",
      "start": 36,
      "end": 45,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Visit nodes until the requested value is found.",
      "timeWhy": "At most n data comparisons; a head match is O(1).",
      "spaceWhy": "One traversal pointer and target parameter.",
      "note": "No pointer identity requirement for value lookup. Function handles null head; demo builder assumes nonempty array. Main searches a fixed zero; practice reads the target.",
      "steps": [
        "Set a cursor to head.",
        "Compare current data to target and return 1 if equal.",
        "Advance next until null; return 0 if absent."
      ],
      "editorialIndex": 0,
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 21,
          "end": 34
        }
      ]
    }
  ],
  "ll-delete": [
    {
      "id": "source-deleteatfront",
      "name": "Delete front",
      "sourceName": "deleteAtFront",
      "start": 38,
      "end": 47,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Remove the current head by moving the head pointer and destroying the old node.",
      "timeWhy": "No traversal; a constant number of pointer assignments and one deletion.",
      "spaceWhy": "One temporary node pointer; no extra nodes.",
      "note": "Handles empty/singleton lists; caller must adopt the returned head.",
      "steps": [
        "If head is null, return null.",
        "Save old head and advance to its successor.",
        "Delete the detached node and return new head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 21,
          "end": 36
        }
      ]
    },
    {
      "id": "source-deleteatlast",
      "name": "Delete back — find penultimate node",
      "sourceName": "deleteAtLast",
      "start": 48,
      "end": 68,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Find the node immediately before the tail, then unlink and delete the tail.",
      "timeWhy": "Starting from only head requires a linear scan to the predecessor.",
      "spaceWhy": "A cursor and constant pointer state.",
      "note": "Even in a DLL, no tail pointer is supplied, so this implementation is O(n), not O(1).",
      "steps": [
        "Handle null and singleton separately, deleting the singleton.",
        "Advance while the next node has a successor.",
        "Delete the final node and set its predecessor next to null.",
        "Return the unchanged head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 21,
          "end": 36
        }
      ]
    },
    {
      "id": "source-deleteatpos",
      "name": "Delete at zero-based position",
      "sourceName": "deleteAtPos",
      "start": 69,
      "end": 92,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Locate the predecessor of the requested position and bypass its next node.",
      "timeWhy": "Front deletion is O(1); at most n predecessor steps otherwise.",
      "spaceWhy": "One cursor and detached-node pointer.",
      "note": "Negative positions are not rejected: pos=−1 can delete the second node when present, instead of doing nothing. Nonnegative out-of-range positions are handled.",
      "steps": [
        "Handle null and index zero separately.",
        "Walk to the predecessor at position−1.",
        "If predecessor or its next is absent, return without deletion.",
        "Redirect next, delete the target and return head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 21,
          "end": 36
        }
      ]
    },
    {
      "id": "source-deleteatvalue",
      "name": "Delete first matching value",
      "sourceName": "deleteAtValue",
      "start": 94,
      "end": 117,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Search for the first matching value and remove that exact node.",
      "timeWhy": "At most n node comparisons followed by constant-time link updates.",
      "spaceWhy": "Constant pointer state; detaches and frees one node.",
      "note": "Only the first matching value is deleted; later duplicates remain.",
      "steps": [
        "Find first matching data, starting at head.",
        "Return the original list if no match.",
        "If target is head, advance head; otherwise redirect predecessor next.",
        "Delete the detached target and return head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 21,
          "end": 36
        }
      ]
    }
  ],
  "ll2-dll-delete": [
    {
      "id": "source-deleteatfront",
      "name": "Delete front",
      "sourceName": "deleteAtFront",
      "start": 36,
      "end": 50,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Remove the current head by moving the head pointer and destroying the old node.",
      "timeWhy": "No traversal; a constant number of pointer assignments and one deletion.",
      "spaceWhy": "One temporary node pointer; no extra nodes.",
      "note": "Handles empty/singleton lists; caller must adopt the returned head.",
      "steps": [
        "If head is null, return null.",
        "Save old head and advance to its successor. Clear the new head prev if present.",
        "Delete the detached node and return new head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToDLL",
          "start": 24,
          "end": 34
        }
      ]
    },
    {
      "id": "source-deleteatend",
      "name": "Delete back — find penultimate node",
      "sourceName": "deleteAtEnd",
      "start": 52,
      "end": 70,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Find the node immediately before the tail, then unlink and delete the tail.",
      "timeWhy": "Starting from only head requires a linear scan to the predecessor.",
      "spaceWhy": "A cursor and constant pointer state.",
      "note": "Even in a DLL, no tail pointer is supplied, so this implementation is O(n), not O(1).",
      "steps": [
        "Handle null and singleton separately, deleting the singleton.",
        "Advance while the next node has a successor.",
        "Delete the final node and set its predecessor next to null.",
        "Return the unchanged head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToDLL",
          "start": 24,
          "end": 34
        }
      ]
    },
    {
      "id": "source-deleteatpos",
      "name": "Delete at zero-based position",
      "sourceName": "deleteAtPos",
      "start": 72,
      "end": 103,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Locate the predecessor of the requested position and bypass its next node.",
      "timeWhy": "Front deletion is O(1); at most n predecessor steps otherwise.",
      "spaceWhy": "One cursor and detached-node pointer.",
      "note": "Negative positions are not rejected: pos=−1 can delete the second node when present, instead of doing nothing. Nonnegative out-of-range positions are handled.",
      "steps": [
        "Handle null and index zero separately.",
        "Walk to the predecessor at position−1.",
        "If predecessor or its next is absent, return without deletion.",
        "Redirect next and fix successor prev, delete the target and return head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToDLL",
          "start": 24,
          "end": 34
        }
      ]
    },
    {
      "id": "source-deleteatvalue",
      "name": "Delete first matching value",
      "sourceName": "deleteAtValue",
      "start": 138,
      "end": 164,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Search for the first matching value and remove that exact node.",
      "timeWhy": "At most n node comparisons followed by constant-time link updates.",
      "spaceWhy": "Constant pointer state; detaches and frees one node.",
      "note": "Only the first matching value is deleted; later duplicates remain.",
      "steps": [
        "Find first matching data, starting at head.",
        "Return the original list if no match.",
        "If target is head, advance head and clear its prev; otherwise redirect predecessor next and successor prev.",
        "Delete the detached target and return head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToDLL",
          "start": 24,
          "end": 34
        }
      ]
    }
  ],
  "ll-insert": [
    {
      "id": "source-insertatbeginning",
      "name": "Insert front",
      "sourceName": "insertAtBeginning",
      "start": 35,
      "end": 44,
      "time": "O(1)",
      "space": "O(1) including one new node",
      "idea": "Prepend a new node before the current head.",
      "timeWhy": "Constant work to allocate and link one node.",
      "spaceWhy": "One newly allocated output node and scalar pointers.",
      "note": "Supports empty lists; caller must retain returned head.",
      "steps": [
        "Allocate a node holding the value.",
        "Set its next to the old head.",
        "Return the new node as head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-insertatlast",
      "name": "Insert back — tail scan",
      "sourceName": "insertAtLast",
      "start": 46,
      "end": 60,
      "time": "O(n)",
      "space": "O(1) including one new node",
      "idea": "Append a new node at the tail, or return it directly for an empty list.",
      "timeWhy": "The source starts from head and scans to the tail, taking at most n steps.",
      "spaceWhy": "One newly allocated node and constant traversal state.",
      "note": "A maintained tail pointer would permit O(1) append, but the source does not have one.",
      "steps": [
        "Allocate a node with null successor.",
        "If head is null, return that node.",
        "Otherwise walk to last node and link its next to the new node.",
        "Return head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-insertatpos",
      "name": "Insert at zero-based position",
      "sourceName": "insertAtPos",
      "start": 62,
      "end": 88,
      "time": "O(n)",
      "space": "O(1) including one new node",
      "idea": "Find the predecessor and splice the new node before the former successor.",
      "timeWhy": "Front insertion is constant time; otherwise at most n steps.",
      "spaceWhy": "A cursor plus one newly allocated node.",
      "note": "Source negative index may insert after head. Positive pos>n is rejected and the unused allocation is deleted; negative indices are not rejected.",
      "steps": [
        "Allocate the new node.",
        "For index zero prepend and return it.",
        "Walk toward the predecessor of pos.",
        "Connect new node to the old successor and predecessor."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-insertbeforegivenvalue",
      "name": "Insert before first matching value",
      "sourceName": "insertBeforeGivenValue",
      "start": 114,
      "end": 142,
      "time": "O(n)",
      "space": "O(1) including one new node",
      "idea": "Insert a new node immediately before the first target value.",
      "timeWhy": "A linear search up to the first match and constant-time splice.",
      "spaceWhy": "One node allocation and constant pointer state.",
      "note": "Missing target must leave the original list unchanged. The original frees unused allocation for empty list or missing target.",
      "steps": [
        "Allocate the candidate node.",
        "If target is the head, link before head and return it.",
        "Otherwise locate the first target or its predecessor.",
        "If found, splice before it; if absent, discard candidate."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-insertaftergivenvalue",
      "name": "Insert after first matching value",
      "sourceName": "insertAfterGivenValue",
      "start": 90,
      "end": 112,
      "time": "O(n)",
      "space": "O(1) including one new node",
      "idea": "Find the target node and insert immediately after it.",
      "timeWhy": "At most n comparisons, then constant pointer rewiring.",
      "spaceWhy": "One output node and a scan pointer.",
      "note": "Only the first matching value is used; absent target leaves list unchanged.",
      "steps": [
        "Allocate the candidate node.",
        "Search for first matching data.",
        "If target is absent or list empty, delete unused allocation.",
        "Otherwise point candidate next to target successor and target next to candidate."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll2-dll-insert": [
    {
      "id": "source-insertatfront",
      "name": "Insert front",
      "sourceName": "insertAtFront",
      "start": 38,
      "end": 46,
      "time": "O(1)",
      "space": "O(1) including one new node",
      "idea": "Prepend a new node before the current head.",
      "timeWhy": "Constant work to allocate and link one node.",
      "spaceWhy": "One newly allocated output node and scalar pointers.",
      "note": "Supports empty lists; caller must retain returned head.",
      "steps": [
        "Allocate a node holding the value.",
        "Set its next to the old head. Set old head prev to new node when present.",
        "Return the new node as head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToDLL",
          "start": 24,
          "end": 36
        }
      ]
    },
    {
      "id": "source-insertatend",
      "name": "Insert back — tail scan",
      "sourceName": "insertAtEnd",
      "start": 48,
      "end": 63,
      "time": "O(n)",
      "space": "O(1) including one new node",
      "idea": "Append a new node at the tail, or return it directly for an empty list.",
      "timeWhy": "The source starts from head and scans to the tail, taking at most n steps.",
      "spaceWhy": "One newly allocated node and constant traversal state.",
      "note": "A maintained tail pointer would permit O(1) append, but the source does not have one.",
      "steps": [
        "Allocate a node with null successor.",
        "If head is null, return that node.",
        "Otherwise walk to last node and link its next to the new node. Set new node prev to old tail.",
        "Return head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToDLL",
          "start": 24,
          "end": 36
        }
      ]
    },
    {
      "id": "source-insertatpos",
      "name": "Insert at zero-based position",
      "sourceName": "insertAtPos",
      "start": 65,
      "end": 95,
      "time": "O(n)",
      "space": "O(1) including one new node",
      "idea": "Find the predecessor and splice the new node before the former successor.",
      "timeWhy": "Front insertion is constant time; otherwise at most n steps.",
      "spaceWhy": "A cursor plus one newly allocated node.",
      "note": "Source negative index may insert after head. For pos>n the traversal stops at the tail and appends anyway; on empty input with pos>0 it dereferences null. Reference rejects invalid indices.",
      "steps": [
        "Allocate the new node.",
        "For index zero prepend and return it.",
        "Walk toward the predecessor of pos.",
        "Connect new node to the old successor and predecessor and update reciprocal prev links."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToDLL",
          "start": 24,
          "end": 36
        }
      ]
    },
    {
      "id": "source-insertatvalue",
      "name": "Insert before first matching value",
      "sourceName": "insertAtValue",
      "start": 97,
      "end": 130,
      "time": "O(n)",
      "space": "O(1) including one new node",
      "idea": "Insert a new node immediately before the first target value.",
      "timeWhy": "A linear search up to the first match and constant-time splice.",
      "spaceWhy": "One node allocation and constant pointer state.",
      "note": "Missing target must leave the original list unchanged. When head is null the original returns without deleting the newly allocated node, leaking it.",
      "steps": [
        "Allocate the candidate node.",
        "If target is the head, link before head and return it.",
        "Otherwise locate the first target or its predecessor.",
        "If found, splice before it using both neighbor links; if absent, discard candidate."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToDLL",
          "start": 24,
          "end": 36
        }
      ]
    }
  ],
  "ll-middle": [
    {
      "id": "source-bruteforce1",
      "name": "Two-pass count — one-based index",
      "sourceName": "bruteForce1",
      "start": 35,
      "end": 58,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Count all nodes and then traverse halfway again.",
      "timeWhy": "First pass n nodes; second pass floor(n/2) links; together O(n).",
      "spaceWhy": "Two counters and one cursor.",
      "note": "Both variants return the second middle for even n; no modification.",
      "steps": [
        "Return head immediately for zero or one node.",
        "Count nodes in a full traversal.",
        "Calculate one-based middle position floor(n/2)+1.",
        "Advance that many minus one next links.",
        "Return the resulting middle pointer."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-bruteforce2",
      "name": "Two-pass count — zero-based distance",
      "sourceName": "bruteForce2",
      "start": 61,
      "end": 84,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Count all nodes and then traverse halfway again.",
      "timeWhy": "First pass n nodes; second pass floor(n/2) links; together O(n).",
      "spaceWhy": "Two counters and one cursor.",
      "note": "Both variants return the second middle for even n; no modification.",
      "steps": [
        "Return head immediately for zero or one node.",
        "Count nodes in a full traversal.",
        "Set a counter to floor(n/2).",
        "Advance until the counter reaches zero.",
        "Return the resulting middle pointer."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — slow and fast pointers",
      "sourceName": "optimal",
      "start": 89,
      "end": 102,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Fast advances twice as quickly; when it reaches the end slow is at floor(n/2).",
      "timeWhy": "At most floor(n/2) loop iterations, each constant work.",
      "spaceWhy": "Two pointers, no allocations.",
      "note": "Even length selects the second middle. The source main prints the suffix, not just middle data.",
      "steps": [
        "Handle zero or one node.",
        "Initialize both pointers at head.",
        "While fast and fast next exist, move slow once and fast twice.",
        "Return slow."
      ],
      "editorialIndex": 0,
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll-reverse": [
    {
      "id": "source-iterative",
      "name": "Optimal — iterative three-pointer reversal",
      "sourceName": "iterative",
      "start": 36,
      "end": 52,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Reverse each next edge while retaining a pointer to the unprocessed suffix.",
      "timeWhy": "Each node is visited and rewired exactly once.",
      "spaceWhy": "Three pointers; no output allocations.",
      "note": "Mutates links; caller must adopt new head. Handles empty/singleton.",
      "steps": [
        "Initialize previous to null and current to head.",
        "Save current next before overwriting it.",
        "Point current next to previous and advance both cursors.",
        "Return previous as the new head."
      ],
      "editorialIndex": 0,
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-recursive",
      "name": "Recursive reversal",
      "sourceName": "recursive",
      "start": 55,
      "end": 66,
      "time": "O(n)",
      "space": "O(n) recursion stack",
      "idea": "Reverse the suffix recursively, then attach the old head after its former successor.",
      "timeWhy": "n−1 recursive transitions and constant work during each unwind.",
      "spaceWhy": "One stack frame per node; C++ does not eliminate this non-tail recursion.",
      "note": "Mutates links; recursive depth can be large on long inputs.",
      "steps": [
        "Return head for zero or one node.",
        "Recursively reverse head next and remember returned new head.",
        "Point former successor next back to head.",
        "Set old head next to null and return new head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll-cycle": [
    {
      "id": "source-bruteforce",
      "name": "Visited node hash map",
      "sourceName": "bruteForce",
      "start": 36,
      "end": 50,
      "time": "O(n) expected; O(n²) worst",
      "space": "O(n)",
      "idea": "Track node addresses, not data, and detect the first revisited address.",
      "timeWhy": "At most n distinct nodes are visited. Expected constant hash operations give O(n); pathological hash-table operations can be linear per node.",
      "spaceWhy": "Up to n distinct pointer keys stored; list is untouched.",
      "note": "Node values may repeat without a cycle; a singleton self-loop is detected.",
      "steps": [
        "Reject empty list or a singleton with null next.",
        "Walk next pointers from head.",
        "If address is already in the map, return true.",
        "Otherwise mark address visited and advance; return false at a null pointer."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — Floyd cycle detection",
      "sourceName": "optimal",
      "start": 53,
      "end": 68,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Two pointers moving at different speeds meet if and only if a reachable cycle exists.",
      "timeWhy": "With μ prefix nodes and λ cyclic nodes, meeting occurs within O(μ+λ) advances; acyclic traversal also terminates in O(n).",
      "spaceWhy": "Two pointer variables; does not change links.",
      "note": "Self-loops are valid cycles. Uses pointer identity, not data.",
      "steps": [
        "Initialize slow and fast at head; reject null or terminal singleton.",
        "Advance slow once and fast twice while both fast links exist.",
        "If pointers meet, return true.",
        "Return false if traversal terminates."
      ],
      "editorialIndex": 0,
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll-cycle-entry": [
    {
      "id": "source-bruteforce",
      "name": "Visited node hash map",
      "sourceName": "bruteForce",
      "start": 36,
      "end": 50,
      "time": "O(n) expected; O(n²) worst",
      "space": "O(n)",
      "idea": "Track node addresses, not data, and detect the first revisited address.",
      "timeWhy": "At most n distinct nodes are visited. Expected constant hash operations give O(n); pathological hash-table operations can be linear per node.",
      "spaceWhy": "Up to n distinct pointer keys stored; list is untouched.",
      "note": "Node values may repeat without a cycle; a singleton self-loop is detected.",
      "steps": [
        "Reject empty list or a singleton with null next.",
        "Walk next pointers from head.",
        "If address is already in the map, return that node as cycle entry.",
        "Otherwise mark address visited and advance; return null at a null pointer."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — Floyd cycle entry",
      "sourceName": "optimal",
      "start": 53,
      "end": 75,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Two pointers moving at different speeds meet if and only if a reachable cycle exists. Reset one to head to recover the entry.",
      "timeWhy": "With μ prefix nodes and λ cyclic nodes, meeting occurs within O(μ+λ) advances; resetting and walking to entry adds μ steps.",
      "spaceWhy": "Two pointer variables; does not change links.",
      "note": "Self-loops are valid cycles. Returns a pointer, not an index; practice driver counts its position.",
      "steps": [
        "Initialize slow and fast at head; reject null or terminal singleton.",
        "Advance slow once and fast twice while both fast links exist.",
        "If pointers meet, reset slow to head and advance both by one until equal; return that node.",
        "Return null if traversal terminates."
      ],
      "editorialIndex": 0,
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll-cycle-length": [
    {
      "id": "source-optimal",
      "name": "Floyd entry then one full circuit",
      "sourceName": "optimal",
      "start": 60,
      "end": 75,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Find a cycle entry via helper and count distinct nodes by returning to that same address.",
      "timeWhy": "Floyd detection and entry search use O(n) steps; circuit takes exactly λ node advances and λ≤n.",
      "spaceWhy": "Helper and caller each use constant pointer state; no recursion.",
      "note": "The reference counts from the meeting point directly, so it avoids the extra entry-finding walk. Both detect a self-loop with length one.",
      "steps": [
        "Call helper to find the cycle entry.",
        "If result is null return zero.",
        "Start at entry next with count one.",
        "Advance and count until returning to entry, then return length."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 36,
          "end": 58
        }
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll-palindrome": [
    {
      "id": "source-bruteforce",
      "name": "Stack of values — nonmutating",
      "sourceName": "bruteForce",
      "start": 35,
      "end": 56,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Push all node values, then compare in reverse order against the same list.",
      "timeWhy": "Two passes: n pushes and up to n comparisons/pops.",
      "spaceWhy": "Stack may hold n values.",
      "note": "Does not modify list links or values.",
      "steps": [
        "Return true for empty/singleton list.",
        "Traverse and push every node data.",
        "Traverse again; compare each value with stack top and pop.",
        "Return false on mismatch or true after all nodes match."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Reverse second half — does not restore links",
      "sourceName": "optimal",
      "start": 74,
      "end": 99,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Use slow/fast midpoint and reverse the second half before comparing corresponding values.",
      "timeWhy": "Midpoint scan, one half reversal and comparison each take O(n).",
      "spaceWhy": "Constant pointers; reverse helper is iterative.",
      "note": "The function returns without restoring links on either success or mismatch. For 1→2→2→1, head traversal becomes 1→2→2, and the last node is detached from the original head. Practice restores the list, as specified.",
      "steps": [
        "Find midpoint via slow/fast traversal.",
        "For odd length skip the middle node.",
        "Reverse the latter half with reverse helper.",
        "Compare from original head and reversed tail until the latter chain ends.",
        "Return whether values match."
      ],
      "helpers": [
        {
          "name": "reverse",
          "start": 58,
          "end": 73
        }
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll-odd-even": [
    {
      "id": "source-bruteforce",
      "name": "Buffer values by positional parity",
      "sourceName": "bruteForce",
      "start": 36,
      "end": 69,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Collect odd-position values, then even-position values, and copy them back.",
      "timeWhy": "Two parity-skipping traversals visit each node once collectively; one full writeback.",
      "spaceWhy": "Vector stores n data values.",
      "note": "Changes data rather than relinking nodes; equal printed values do not demonstrate node identity preservation.",
      "steps": [
        "Collect odd-position values using two-link jumps.",
        "Collect even-position values in order.",
        "Traverse the existing chain and overwrite its data from the vector.",
        "Return original head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — splice odd and even chains",
      "sourceName": "optimal",
      "start": 73,
      "end": 92,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Maintain odd and even tails with the original even head saved for joining.",
      "timeWhy": "Loop advances through the original list, preserving each node and doing constant pointer work.",
      "spaceWhy": "Three pointers, no new nodes.",
      "note": "Reorders existing nodes by positions, not values; preserves order within each group.",
      "steps": [
        "Return early for zero or one node.",
        "Set odd=head, even=head next and save even head.",
        "While an even node has a following odd, link odd to next odd and even to next even.",
        "Join the final odd tail to the saved even head."
      ],
      "editorialIndex": 0,
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll-remove-nth": [
    {
      "id": "source-bruteforce",
      "name": "Two passes — count from the head",
      "sourceName": "bruteForce",
      "start": 36,
      "end": 68,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Convert tail-relative k to zero-based target index n−k.",
      "timeWhy": "One full length pass and at most n−1 traversal steps.",
      "spaceWhy": "Scalar length/count and pointers; no new nodes.",
      "note": "Invalid k is not checked: k≤0 or k>n can traverse beyond the list, and singleton k=1 returns null without deleting the node. Reference guards invalid k and frees the node.",
      "steps": [
        "Handle null or singleton with k=1.",
        "Count n and compute result=n−k.",
        "If result is zero delete head; otherwise move to predecessor.",
        "Bypass and delete the target."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Two-pointer gap — invalid k not rejected",
      "sourceName": "optimal",
      "start": 71,
      "end": 103,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Advance fast by k nodes then move both pointers so slow reaches the predecessor of the kth-from-tail target.",
      "timeWhy": "At most n advances of fast and n of slow.",
      "spaceWhy": "Constant pointers and counters.",
      "note": "When k>n the source incorrectly deletes head (e.g. [2,3], k=3 returns [3]); k=0 may dereference a null target and singleton k=1 leaks the node. Reference validates k.",
      "steps": [
        "Handle null or singleton with k=1.",
        "Advance fast by k or until null.",
        "If fast is null, delete head and return successor.",
        "Otherwise advance both until fast is at tail, then bypass and delete slow next."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll-delete-middle": [
    {
      "id": "source-optimal1",
      "name": "Slow/fast with explicit predecessor",
      "sourceName": "optimal1",
      "start": 36,
      "end": 53,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Track the node before slow while finding the middle.",
      "timeWhy": "At most n/2 pointer-loop iterations and constant deletion work.",
      "spaceWhy": "Three pointer variables.",
      "note": "For singleton the source returns null without deleting head (memory leak). Other valid lists delete second middle if even.",
      "steps": [
        "Handle empty/singleton by returning null.",
        "Start slow and fast at head and predecessor at null.",
        "Each iteration remember slow, advance slow once and fast twice.",
        "Bypass middle using predecessor and delete it."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-optimal2",
      "name": "Offset fast pointer — predecessor directly",
      "sourceName": "optimal2",
      "start": 56,
      "end": 74,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Start fast two nodes ahead to stop slow one node before the middle.",
      "timeWhy": "One fast/slow traversal, with constant splice work.",
      "spaceWhy": "Two cursors and one detached pointer.",
      "note": "Singleton memory leak as in the first variant, because early return omits delete.",
      "steps": [
        "Return null for empty/singleton.",
        "Advance fast two steps ahead of slow.",
        "Move slow once and fast twice until end.",
        "Detach slow next, delete it and return head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll-sort": [
    {
      "id": "source-bruteforce",
      "name": "Extract, sort and rewrite data",
      "sourceName": "bruteForce",
      "start": 36,
      "end": 58,
      "time": "O(n log(n+1))",
      "space": "O(n) array + typical O(log(n+1)) sort stack",
      "idea": "Copy all data into a vector, sort and write values back.",
      "timeWhy": "Two linear traversals plus n log n comparisons for std::sort.",
      "spaceWhy": "Vector stores n values and typical introsort stack is logarithmic.",
      "note": "Does not relink existing nodes as required; changes node payloads.",
      "steps": [
        "Collect data into a vector.",
        "Sort values ascending.",
        "Traverse the original list and overwrite each value in order.",
        "Return original head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Top-down merge sort — leaked dummy nodes",
      "sourceName": "optimal",
      "start": 101,
      "end": 116,
      "time": "O(n log(n+1))",
      "space": "O(log(n+1)) recursion stack + O(n) leaked allocations",
      "idea": "Split around the left-half tail, recursively sort both halves, and merge by relinking.",
      "timeWhy": "Middle scan and merge at a recursion level visit O(n) nodes altogether; logarithmically many levels.",
      "spaceWhy": "Balanced recursion uses O(log n) stack. mergeSort allocates one dummy via new on every nontrivial merge and never deletes it; n−1 dummy nodes leak for n≥1.",
      "note": "Reuses data nodes, but merge dummy is leaked; equal values are selected from the right half first, so it is not stable. The reference uses a local stack dummy and no leaked allocation.",
      "steps": [
        "Return immediately for zero/one node.",
        "Use middleElement to find the left-half tail and sever the next link.",
        "Recursively sort both halves.",
        "mergeSort appends smaller current head or remaining chain and returns dummy next."
      ],
      "helpers": [
        {
          "name": "middleElement",
          "start": 61,
          "end": 74
        },
        {
          "name": "mergeSort",
          "start": 76,
          "end": 99
        }
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll2-sort-012": [
    {
      "id": "source-optimal1",
      "name": "Count 0/1/2 and rewrite values",
      "sourceName": "optimal1",
      "start": 36,
      "end": 69,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Count each of the three values, then refill data in sorted order.",
      "timeWhy": "One count pass and one total writeback of n elements.",
      "spaceWhy": "Three counters and one cursor.",
      "note": "Assumes only 0,1,2; other values are treated as 2. Modifies values rather than relinking nodes, contrary to lesson contract.",
      "steps": [
        "Return early for null/singleton.",
        "Count zeros, ones and twos.",
        "Overwrite the first zero-count nodes with 0, next one-count with 1, remaining with 2.",
        "Return head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-optimal2",
      "name": "Optimal — stable three-chain relinking",
      "sourceName": "optimal2",
      "start": 72,
      "end": 116,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Append existing nodes to value-specific chains, then connect those chains in order.",
      "timeWhy": "One classification pass, constant time to append each node and join chains.",
      "spaceWhy": "Three dummy nodes allocated and freed, plus constant tail/cursor pointers.",
      "note": "Preserves relative identity order within equal-valued nodes; assumes only 0/1/2.",
      "steps": [
        "Create three dummy heads and corresponding tails.",
        "Walk original nodes, appending each to its appropriate chain.",
        "Terminate the 2-chain, then connect final zero node to first nonempty remaining chain and final one node to twos.",
        "Delete all three dummy nodes and return first real node."
      ],
      "editorialIndex": 0,
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll2-intersection": [
    {
      "id": "source-bruteforce",
      "name": "Nested pointer comparisons",
      "sourceName": "bruteForce",
      "start": 53,
      "end": 66,
      "time": "O(nm+n)",
      "space": "O(1)",
      "idea": "Test whether each node of A is identical to any node of B.",
      "timeWhy": "For each of n nodes, scan at most m nodes; even if B is empty the outer traversal is O(n).",
      "spaceWhy": "Two cursors; no extra storage.",
      "note": "Equal data does not imply intersection. Empty lists are handled.",
      "steps": [
        "Start at first node of A.",
        "For every A node restart B from its head.",
        "Return the A pointer on address equality.",
        "If no shared pointer was found return null."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 32
        },
        {
          "name": "getKth",
          "start": 34,
          "end": 37
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Switch heads — missing initial null guard",
      "sourceName": "optimal",
      "start": 68,
      "end": 83,
      "time": "O(n+m)",
      "space": "O(1)",
      "idea": "Each pointer traverses both lists to equalize distances to any shared tail.",
      "timeWhy": "With nonempty inputs each cursor crosses at most n+m nodes, either meeting at a shared node or both reaching null.",
      "spaceWhy": "Two pointer variables; no mutation.",
      "note": "If exactly one input head is null, the initial a->next or b->next is undefined. The reference redirects before dereferencing null and returns an index rather than a pointer.",
      "steps": [
        "Start a at headA and b at headB.",
        "Advance both by one; return if they meet.",
        "When one becomes null, redirect to the other head.",
        "Continue until equal and return pointer."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 32
        },
        {
          "name": "getKth",
          "start": 34,
          "end": 37
        }
      ]
    }
  ],
  "ll2-add-one": [
    {
      "id": "source-iterative",
      "name": "Reverse, propagate carry, reverse back",
      "sourceName": "iterative",
      "start": 53,
      "end": 83,
      "time": "O(n)",
      "space": "O(1) auxiliary plus at most one new node",
      "idea": "Reverse the list to access least-significant digit, perform addition, then restore forward order.",
      "timeWhy": "Two O(n) reversals and at most n carry updates.",
      "spaceWhy": "Constant pointers and one possible extra carry node.",
      "note": "Works for nonempty canonical digit lists. Empty input returns null; not in the stated domain.",
      "steps": [
        "Reverse the list with reverseLL.",
        "Set carry=1 and propagate through consecutive trailing nines.",
        "Update the first digit that absorbs carry; append 1 if carry survives at the end.",
        "Reverse again and return forward-order head."
      ],
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "reverseLL",
          "start": 34,
          "end": 50
        }
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    },
    {
      "id": "source-recursive",
      "name": "Recursive carry propagation",
      "sourceName": "recursive",
      "start": 102,
      "end": 112,
      "time": "O(n)",
      "space": "O(n) recursion stack plus at most one node",
      "idea": "Recursively reach the least-significant end and propagate carry toward the most-significant digit.",
      "timeWhy": "One recursive call per node, constant arithmetic on unwind.",
      "spaceWhy": "Linear call depth and at most one new leading node.",
      "note": "Uses stack rather than explicit reversal; modifies digit data in place.",
      "steps": [
        "Call helper at head; null base case returns carry one.",
        "On unwind add carry to current digit, set to zero and return one on result ten.",
        "Otherwise store sum and return zero.",
        "If carry remains at head allocate a new leading 1."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 85,
          "end": 99
        }
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll2-add-two": [
    {
      "id": "source-optimal",
      "name": "Reverse inputs, build sum, reverse output",
      "sourceName": "optimal",
      "start": 56,
      "end": 90,
      "time": "O(n+m)",
      "space": "O(max(n,m)) output + O(1) working state; one leaked dummy",
      "idea": "Access least-significant digits by reversing both input lists, create a fresh least-significant-first result, then reverse it.",
      "timeWhy": "Input reversals take O(n+m), addition at most max(n,m)+1 iterations, and result reversal O(max(n,m)).",
      "spaceWhy": "Fresh output digits are necessary. Apart from a heap dummy and constant pointers/carry, there is no extra buffer. The dummy is leaked.",
      "note": "Input links are reversed and not restored; original driver may lose access to most input nodes. Heap dummy is not deleted. The reference manages ownership and frees inputs after construction.",
      "steps": [
        "Reverse each input using reverseLL.",
        "Initialize a dummy result and carry zero.",
        "Add available digits plus carry, append sum%10, update carry=sum/10 and advance existing inputs.",
        "Reverse dummy next to produce most-significant-first output."
      ],
      "helpers": [
        {
          "name": "reverseLL",
          "start": 36,
          "end": 52
        }
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 22,
          "end": 35
        }
      ]
    }
  ],
  "ll2-reverse-k": [
    {
      "id": "source-reversekgroup",
      "name": "Recursive complete-group reversal",
      "sourceName": "reverseKGroup",
      "start": 52,
      "end": 77,
      "time": "O(n)",
      "space": "O(ceil(n/k)) recursion stack for k>1",
      "idea": "Find the end of a full group, detach it, reverse it, then recursively process remaining groups.",
      "timeWhy": "Each full group is scanned and reversed in O(k), and a final incomplete group is scanned once; sum O(n).",
      "spaceWhy": "One stack frame per completed group plus final call; k=1 returns immediately.",
      "note": "Correct for positive k; recursive depth can grow to n/2 for k=2. Iterative reference avoids that stack.",
      "steps": [
        "Handle null or k=1.",
        "Scan up to k nodes from the current head.",
        "On a full group save successor and sever group tail next.",
        "Reverse detached group, recursively process suffix, and link former group head to suffix result.",
        "If fewer than k nodes remain, preserve the original order."
      ],
      "helpers": [
        {
          "name": "reverse",
          "start": 34,
          "end": 50
        }
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll2-rotate": [
    {
      "id": "source-optimal",
      "name": "Right rotation — modular gap",
      "sourceName": "optimal",
      "start": 36,
      "end": 69,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Count n, reduce k modulo n, then use an offset between fast and slow to identify the new tail.",
      "timeWhy": "Length scan plus r<n advances of fast and simultaneous movement to tail; total O(n).",
      "spaceWhy": "Constant pointers and a counter; no extra nodes.",
      "note": "For r=0, fast and slow both end at old tail; circular connection then cut restores the original list. Requires k≥0.",
      "steps": [
        "Return for empty, singleton or k=0.",
        "Count nodes and compute r=k mod n.",
        "Advance fast r steps, then move both until fast reaches tail.",
        "Link tail to old head, assign slow next as new head, and cut slow next."
      ],
      "editorialIndex": 0,
      "relatedUtilities": [
        {
          "name": "convertArrToList",
          "start": 20,
          "end": 33
        }
      ]
    }
  ],
  "ll2-flatten": [
    {
      "id": "source-flattenbrute",
      "name": "Collect, sort, allocate new bottom chain",
      "sourceName": "flattenBrute",
      "start": 32,
      "end": 59,
      "time": "O(N log(N+1))",
      "space": "O(N) vector + O(N) new nodes",
      "idea": "Visit every horizontal head and its bottom chain, collect all values, sort, and build a fresh vertical list.",
      "timeWhy": "N total values are collected, sorted in O(N log(N+1)), then allocated in linear time.",
      "spaceWhy": "N-element vector and N new result nodes; does not reuse input nodes.",
      "note": "Violates the lesson requirement to reuse existing nodes; original input stays allocated.",
      "steps": [
        "Handle null root.",
        "Traverse each column using horizontal then bottom pointers.",
        "Sort the collected values.",
        "Allocate a sorted new bottom chain and return its head."
      ],
      "relatedUtilities": [
        {
          "name": "printBottom",
          "start": 101,
          "end": 107
        },
        {
          "name": "buildSample",
          "start": 111,
          "end": 136
        }
      ]
    },
    {
      "id": "source-flattenoptimal",
      "name": "Recursive right-to-left merging — stale next links",
      "sourceName": "flattenOptimal",
      "start": 89,
      "end": 96,
      "time": "O(Nc) worst, N total nodes, c columns",
      "space": "O(c) recursion stack",
      "idea": "Flatten the remaining columns recursively and merge their growing sorted chain with the current sorted column.",
      "timeWhy": "Each merge costs the sum of its input lengths; a node may be processed in up to c−1 merges. Equal-length columns give Θ(Nc) worst-case work, not O(N).",
      "spaceWhy": "Recursion depth c; mergeBottom uses a stack dummy and constant pointers. No new output nodes.",
      "note": "Reuses nodes and bottom order is sorted, but mergeBottom clears next only while selecting nodes inside the loop; an appended remainder can retain stale next links. With columns [5] then [2], node 5 retains next pointing to 2. The heap reference clears every next link and improves complexity.",
      "steps": [
        "Return if root is null or has no horizontal successor.",
        "Recursively flatten root next and save the resulting chain.",
        "Call mergeBottom to select smaller heads and set each selected node next to null.",
        "Append any remaining bottom chain and return merged head."
      ],
      "helpers": [
        {
          "name": "mergeBottom",
          "start": 65,
          "end": 87
        }
      ],
      "relatedUtilities": [
        {
          "name": "printBottom",
          "start": 101,
          "end": 107
        },
        {
          "name": "buildSample",
          "start": 111,
          "end": 136
        }
      ]
    }
  ],
  "ll2-clone-random": [
    {
      "id": "source-copyrandomlistbrute",
      "name": "Hash-map deep copy",
      "sourceName": "copyRandomListBrute",
      "start": 29,
      "end": 51,
      "time": "O(n) expected; O(n²) worst",
      "space": "O(n) mapping + O(n) output nodes",
      "idea": "Create a clone for each original address and use the map to translate next/random pointers.",
      "timeWhy": "Two traversals perform expected constant hash operations each; worst-case collision chains can yield quadratic time.",
      "spaceWhy": "Map stores n original→clone pairs plus possibly a null key; n new nodes are the output.",
      "note": "Original next and random links are unchanged. Assumes random pointers are null or point into the input chain.",
      "steps": [
        "Return null for empty list.",
        "Allocate a clone for every original, storing correspondence by address.",
        "Traverse again, mapping each next and random pointer to its clone.",
        "Return the mapped clone of head."
      ],
      "relatedUtilities": [
        {
          "name": "buildSample",
          "start": 102,
          "end": 123
        },
        {
          "name": "printList",
          "start": 129,
          "end": 138
        }
      ]
    },
    {
      "id": "source-copyrandomlistoptimal",
      "name": "Optimal — interleave, assign, detach",
      "sourceName": "copyRandomListOptimal",
      "start": 58,
      "end": 95,
      "time": "O(n)",
      "space": "O(1) auxiliary excluding O(n) copy nodes",
      "idea": "Insert copies beside originals so every original random target has its clone at target next.",
      "timeWhy": "Three linear passes: interleave, set random pointers, separate. Each node is touched constant times.",
      "spaceWhy": "Constant pointers, n new output nodes.",
      "note": "Temporarily mutates original next links but restores them; random targets remain internal to the deep copy. Assumes valid internal random pointers.",
      "steps": [
        "Insert a new clone immediately after each original.",
        "For each original with random target set clone random to target next.",
        "Restore each original next by skipping its clone and connect clones by skipping originals.",
        "Return the first clone."
      ],
      "editorialIndex": 0,
      "relatedUtilities": [
        {
          "name": "buildSample",
          "start": 102,
          "end": 123
        },
        {
          "name": "printList",
          "start": 129,
          "end": 138
        }
      ]
    }
  ],
  "ll2-dll-reverse": [
    {
      "id": "source-reverseddl1",
      "name": "Stack values — does not reverse links",
      "sourceName": "reverseDDL1",
      "start": 38,
      "end": 60,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Store all data in a stack then overwrite nodes with reversed values.",
      "timeWhy": "One push pass and one pop/writeback pass.",
      "spaceWhy": "Stack holds n values.",
      "note": "Both directions print reversed data, but node links and head identity are unchanged; fails requirement to reverse prev/next links.",
      "steps": [
        "Return null if empty.",
        "Push each original value.",
        "Walk forward and assign popped values to each node.",
        "Return original head."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToDLL",
          "start": 24,
          "end": 36
        }
      ]
    },
    {
      "id": "source-reverse",
      "name": "Optimal — reverse reciprocal links",
      "sourceName": "reverse",
      "start": 62,
      "end": 82,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Reverse next and prev for each existing node, traversing along the former next chain.",
      "timeWhy": "Each node is processed once and updates two links.",
      "spaceWhy": "Current and temporary pointers only.",
      "note": "Mutates links and returns old tail. New head prev is null and new tail next is null.",
      "steps": [
        "Handle null or singleton.",
        "Set old head next to null and its prev to former second.",
        "For each remaining node set prev to old next, set next to previous processed node and advance via saved old next.",
        "Return last processed node, the old tail."
      ],
      "editorialIndex": 0,
      "relatedUtilities": [
        {
          "name": "convertArrToDLL",
          "start": 24,
          "end": 36
        }
      ]
    }
  ],
  "ll2-dll-delete-all": [
    {
      "id": "source-optimal",
      "name": "Single scan — unlink all target values",
      "sourceName": "optimal",
      "start": 38,
      "end": 66,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Remove every matching node while preserving neighbor reciprocity and original order of retained nodes.",
      "timeWhy": "At most n visits and constant pointer updates/deletion per match.",
      "spaceWhy": "Saved predecessor/successor and cursor only.",
      "note": "Handles consecutive matches, all matches, absent value, and null head.",
      "steps": [
        "Start at head and visit each node.",
        "On target match save prev and next; update head if necessary.",
        "Connect retained predecessor to successor and successor back to predecessor if present.",
        "Delete target and advance using the saved successor."
      ],
      "editorialIndex": 0,
      "relatedUtilities": [
        {
          "name": "convertArrToDLL",
          "start": 24,
          "end": 36
        }
      ]
    }
  ],
  "ll2-dll-two-sum": [
    {
      "id": "source-optimal",
      "name": "Opposite-end pointers — duplicates not skipped",
      "sourceName": "optimal",
      "start": 39,
      "end": 70,
      "time": "O(n)",
      "space": "O(1) auxiliary excluding output pairs",
      "idea": "Use sorted order to move inward from the first and last nodes based on the sum.",
      "timeWhy": "Find tail in O(n), then each pointer moves monotonically inward; at most n further moves.",
      "spaceWhy": "Two end pointers and a vector of at most O(n) output pairs.",
      "note": "Does not skip duplicate values: [1,1,2,2,3,3] target 4 emits (1,3) twice before (2,2). Reference returns each value pair once. Sum fits int under current bounds.",
      "steps": [
        "Return empty vector for null head.",
        "Find tail and set left/right at opposite ends.",
        "While neither meets nor crosses, compare sum to target.",
        "On match append pair and move both one step; otherwise move the appropriate boundary."
      ],
      "relatedUtilities": [
        {
          "name": "convertArrToDLL",
          "start": 24,
          "end": 36
        }
      ]
    }
  ],
  "ll2-dll-dedup": [
    {
      "id": "source-optimal",
      "name": "One pass — remove duplicate successors",
      "sourceName": "optimal",
      "start": 39,
      "end": 60,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Keep the first node in each equal-value run and unlink the rest.",
      "timeWhy": "Every iteration deletes a duplicate or advances current, so O(n) total.",
      "spaceWhy": "Constant pointers and no output allocation.",
      "note": "Requires sorted list so identical values are adjacent. Retains the first node object in each run.",
      "steps": [
        "Return early for zero/one node.",
        "Compare current data with its successor.",
        "If equal, bypass and delete the successor, updating the next surviving node prev.",
        "Otherwise advance current; repeat until tail."
      ],
      "editorialIndex": 0,
      "relatedUtilities": [
        {
          "name": "convertArrToDLL",
          "start": 24,
          "end": 36
        }
      ]
    }
  ],
  "sq-array-stack": [
    {
      "id": "source-mystack",
      "name": "Fixed array — top index",
      "sourceName": "MyStack",
      "start": 4,
      "end": 47,
      "time": "O(capacity) construction; O(1) per operation",
      "space": "O(capacity) allocated array",
      "idea": "Keep a signed top index that starts at −1 and moves with push/pop.",
      "timeWhy": "Vector construction initializes capacity slots. Push, pop, peek, size, empty and full use constant-time checks and assignments.",
      "spaceWhy": "The vector reserves capacity entries; top and capacity are two scalar fields.",
      "note": "The class uses −1 as an empty sentinel; the practice driver distinguishes a stored −1 using explicit EMPTY status. Overflow prints a message and rejects the push; empty peek prints a message. Original driver is not the Arena operation protocol.",
      "steps": [
        "Initialize top to −1 and allocate capacity entries.",
        "Push only if top is not capacity−1; increment before writing.",
        "Pop returns arr[top] and decrements; peek reads without changing top.",
        "Size is top+1; empty/full compare top with its two limits."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "push",
          "start": 15,
          "end": 22
        },
        {
          "name": "pop",
          "start": 24,
          "end": 28
        },
        {
          "name": "peek",
          "start": 30,
          "end": 36
        },
        {
          "name": "size",
          "start": 38,
          "end": 40
        },
        {
          "name": "isEmpty",
          "start": 41,
          "end": 43
        },
        {
          "name": "isFull",
          "start": 44,
          "end": 46
        }
      ]
    }
  ],
  "sq-circular-queue": [
    {
      "id": "source-myqueue",
      "name": "Circular array — front, rear and count",
      "sourceName": "MyQueue",
      "start": 7,
      "end": 68,
      "time": "O(capacity) construction; O(1) per operation",
      "space": "O(capacity) allocated array",
      "idea": "Reuse freed slots with modular arithmetic and distinguish full from empty by currSize.",
      "timeWhy": "Vector initialization costs O(capacity). Enqueue/dequeue/front/rear/size/empty/full need only constant field operations.",
      "spaceWhy": "The allocated vector has capacity entries plus four scalar fields.",
      "note": "The class uses −1 as an empty sentinel; the practice driver distinguishes a stored −1 using explicit EMPTY status. Dequeue returns void, not the removed item; read front before dequeue if needed. A full enqueue silently does nothing.",
      "steps": [
        "Initialize front and rear to −1, count to zero.",
        "First enqueue sets both indices to zero; later enqueues advance rear modulo capacity.",
        "Dequeue advances front modulo capacity or resets both indices when removing the sole item.",
        "Increment/decrement count and guard full/empty; getters inspect current front/rear."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "isEmpty",
          "start": 22,
          "end": 24
        },
        {
          "name": "isFull",
          "start": 26,
          "end": 28
        },
        {
          "name": "enqueue",
          "start": 30,
          "end": 41
        },
        {
          "name": "dequeue",
          "start": 43,
          "end": 53
        },
        {
          "name": "getFront",
          "start": 55,
          "end": 58
        },
        {
          "name": "getRear",
          "start": 60,
          "end": 63
        },
        {
          "name": "size",
          "start": 65,
          "end": 67
        }
      ]
    }
  ],
  "sq-queue-stacks-push": [
    {
      "id": "source-myqueue",
      "name": "Two stacks — costly enqueue",
      "sourceName": "MyQueue",
      "start": 5,
      "end": 51,
      "time": "Enqueue O(n); other operations O(1)",
      "space": "O(n) total storage",
      "idea": "Maintain the oldest value on top of st1 by temporarily reversing the stack during enqueue.",
      "timeWhy": "Enqueue transfers n old entries to st2 and back, plus one push. Dequeue, peek, size and empty do constant work.",
      "spaceWhy": "Each of the n live values occupies one stack entry; the temporary stack does not duplicate live entries conceptually, aside from one transient push.",
      "note": "The class uses −1 as an empty sentinel; the practice driver distinguishes a stored −1 using explicit EMPTY status. Peek is the source name for front. This is the costly-enqueue implementation, not the lazy transfer version.",
      "steps": [
        "Move all existing items from st1 to st2.",
        "Push the incoming item onto empty st1.",
        "Transfer st2 back so oldest item is on top.",
        "Dequeue/peek use st1 top; maintain currSize on successful changes."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "enqueue",
          "start": 10,
          "end": 27
        },
        {
          "name": "dequeue",
          "start": 29,
          "end": 37
        },
        {
          "name": "peek",
          "start": 39,
          "end": 42
        },
        {
          "name": "isEmpty",
          "start": 44,
          "end": 46
        },
        {
          "name": "size",
          "start": 48,
          "end": 50
        }
      ]
    }
  ],
  "sq-queue-stacks-lazy": [
    {
      "id": "source-myqueue",
      "name": "Two stacks — transfer and restore",
      "sourceName": "MyQueue",
      "start": 5,
      "end": 61,
      "time": "Enqueue O(1); dequeue/peek Θ(n); size/empty O(1)",
      "space": "O(n) total storage",
      "idea": "Keep arrivals on st1, reverse into st2 for access, then restore remaining values after every access.",
      "timeWhy": "A dequeue or peek moves all n elements into st2 and moves the remaining elements back; n repeated peeks with no changes cost Θ(n²).",
      "spaceWhy": "Two stacks hold n live values in total, with a scalar size counter.",
      "note": "The class uses −1 as an empty sentinel; the practice driver distinguishes a stored −1 using explicit EMPTY status. Not amortized O(1) for dequeue or peek: st2 is drained back after each operation. The practice reference retains the outgoing stack and only refills it when empty, giving amortized O(1).",
      "steps": [
        "Enqueue directly onto st1.",
        "For dequeue or peek transfer all st1 values into st2.",
        "Read oldest from st2; pop only for dequeue.",
        "Transfer remaining st2 values back into st1; decrement count only on dequeue."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "enqueue",
          "start": 10,
          "end": 14
        },
        {
          "name": "dequeue",
          "start": 16,
          "end": 34
        },
        {
          "name": "peek",
          "start": 36,
          "end": 52
        },
        {
          "name": "isEmpty",
          "start": 54,
          "end": 56
        },
        {
          "name": "size",
          "start": 58,
          "end": 60
        }
      ]
    }
  ],
  "sq-stack-one-queue": [
    {
      "id": "source-mystack",
      "name": "One queue — rotate after push",
      "sourceName": "MyStack",
      "start": 5,
      "end": 40,
      "time": "Push O(n); pop/top/empty O(1)",
      "space": "O(n) queue storage",
      "idea": "Maintain the latest pushed element at the front of a single queue.",
      "timeWhy": "Push records the old size and rotates exactly n old elements; pop, top and empty use the queue front or empty check.",
      "spaceWhy": "A queue stores n live elements; rotation uses a scalar counter, not a second queue.",
      "note": "The class uses −1 as an empty sentinel; the practice driver distinguishes a stored −1 using explicit EMPTY status. The class has no explicit size() method, though q.size() is available. Reference exposes SIZE and protocol-specific statuses.",
      "steps": [
        "Record old queue size.",
        "Push the new value at the back.",
        "Rotate exactly the old size to move the new element to the front.",
        "Pop or inspect front; check emptiness before access."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "push",
          "start": 8,
          "end": 18
        },
        {
          "name": "pop",
          "start": 20,
          "end": 27
        },
        {
          "name": "top",
          "start": 29,
          "end": 35
        },
        {
          "name": "isEmpty",
          "start": 37,
          "end": 39
        }
      ]
    }
  ],
  "sq-stack-two-queues": [
    {
      "id": "source-mystack",
      "name": "Two queues — transfer on push",
      "sourceName": "MyStack",
      "start": 5,
      "end": 41,
      "time": "Push O(n); pop/top/empty O(1)",
      "space": "O(n) total queue storage",
      "idea": "Use a spare queue to prepend each new value before moving the older values.",
      "timeWhy": "Each push transfers n old items from q1 to q2, then swaps queues in constant time with default containers; other methods access the front.",
      "spaceWhy": "Both queues together hold n live values, with q2 empty after a push.",
      "note": "The class uses −1 as an empty sentinel; the practice driver distinguishes a stored −1 using explicit EMPTY status. No explicit size() member; q1.size() gives the number of live entries.",
      "steps": [
        "Append the new value to q2.",
        "Drain q1 into q2 preserving the old order.",
        "Swap q1 and q2, so q1 front is newest.",
        "Pop/top read q1 front after checking empty."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "push",
          "start": 9,
          "end": 19
        },
        {
          "name": "pop",
          "start": 21,
          "end": 28
        },
        {
          "name": "top",
          "start": 30,
          "end": 36
        },
        {
          "name": "isEmpty",
          "start": 38,
          "end": 40
        }
      ]
    }
  ],
  "sq-stack-linked": [
    {
      "id": "source-mystack",
      "name": "Linked stack — head as top",
      "sourceName": "MyStack",
      "start": 4,
      "end": 51,
      "time": "O(1) per operation",
      "space": "O(n) live nodes; O(1) metadata",
      "idea": "Insert/remove at the head of a singly linked list.",
      "timeWhy": "Push allocates and prepends one node; pop unlinks and deletes the first node; top, size and empty are constant-time.",
      "spaceWhy": "One integer and next pointer per live node, plus stack head and count.",
      "note": "The class uses −1 as an empty sentinel; the practice driver distinguishes a stored −1 using explicit EMPTY status. No destructor frees nodes remaining when the stack object is destroyed, and default copying aliases its raw pointers. Use the full class and Node definition together.",
      "steps": [
        "Allocate a node and set next to old head.",
        "Update head and count on push.",
        "Pop saves value, advances head, deletes detached node and decrements count.",
        "Top reads head data; size and isEmpty inspect maintained state."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "push",
          "start": 19,
          "end": 24
        },
        {
          "name": "pop",
          "start": 26,
          "end": 37
        },
        {
          "name": "top",
          "start": 39,
          "end": 42
        },
        {
          "name": "isEmpty",
          "start": 44,
          "end": 46
        },
        {
          "name": "size",
          "start": 48,
          "end": 50
        }
      ]
    }
  ],
  "sq-queue-linked": [
    {
      "id": "source-myqueue",
      "name": "Linked queue — head and tail",
      "sourceName": "MyQueue",
      "start": 4,
      "end": 79,
      "time": "O(1) per queue operation; display O(n)",
      "space": "O(n) live nodes; O(1) metadata",
      "idea": "Maintain front and rear pointers for constant-time removal and append.",
      "timeWhy": "Enqueue links one new tail, dequeue deletes one head; front/size/empty are O(1). display alone traverses all n nodes.",
      "spaceWhy": "One Node allocation per live entry, with front, rear and count as metadata.",
      "note": "The class uses −1 as an empty sentinel; the practice driver distinguishes a stored −1 using explicit EMPTY status. No destructor frees remaining nodes and default copying aliases raw pointers; display is a demonstration utility, not constant time.",
      "steps": [
        "Allocate the new node and append at rear; initialize both pointers when empty.",
        "Dequeue saves front value and moves front to next.",
        "If the removed node was last, reset rear to null; then delete node and decrement count.",
        "Read front and size directly; display walks the entire list."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "isEmpty",
          "start": 27,
          "end": 29
        },
        {
          "name": "enqueue",
          "start": 31,
          "end": 43
        },
        {
          "name": "dequeue",
          "start": 45,
          "end": 60
        },
        {
          "name": "getFront",
          "start": 62,
          "end": 65
        },
        {
          "name": "size",
          "start": 67,
          "end": 69
        },
        {
          "name": "display",
          "start": 71,
          "end": 78
        }
      ]
    }
  ],
  "sq-min-stack-pair": [
    {
      "id": "source-minstack",
      "name": "Stack of (value, minimum) pairs",
      "sourceName": "MinStack",
      "start": 4,
      "end": 35,
      "time": "O(1) per operation",
      "space": "O(n) pairs",
      "idea": "Store the running minimum alongside every inserted value so pop restores its predecessor automatically.",
      "timeWhy": "Push computes one min; top/minElement/pop/empty inspect or change the top pair in constant time.",
      "spaceWhy": "Two int fields per entry, equivalent to O(n) storage; no rescanning is required.",
      "note": "The class uses −1 as an empty sentinel; the practice driver distinguishes a stored −1 using explicit EMPTY status. pop returns void and there is no explicit size() member. Practice prints the popped value and handles SIZE.",
      "steps": [
        "On empty push store (v,v).",
        "Otherwise store (v,min(v,previous minimum)).",
        "Top returns first field and minElement returns second.",
        "Pop removes the pair, exposing the previous minimum."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "push",
          "start": 7,
          "end": 15
        },
        {
          "name": "pop",
          "start": 17,
          "end": 20
        },
        {
          "name": "top",
          "start": 22,
          "end": 25
        },
        {
          "name": "minElement",
          "start": 27,
          "end": 30
        },
        {
          "name": "isEmpty",
          "start": 32,
          "end": 34
        }
      ]
    }
  ],
  "sq-min-stack-encoded": [
    {
      "id": "source-minstack",
      "name": "Encoded stack — one running minimum",
      "sourceName": "MinStack",
      "start": 4,
      "end": 55,
      "time": "O(1) per operation",
      "space": "O(n) 64-bit entries; O(1) metadata",
      "idea": "Encode a new minimum as 2v−oldMin so its stored marker is strictly below v.",
      "timeWhy": "Each method performs constant comparisons, pushes/pops and arithmetic. No scan is needed.",
      "spaceWhy": "One long long entry per value plus a long long minimum; O(n) total storage, O(1) metadata rather than a separate minimum per entry.",
      "note": "The class uses −1 as an empty sentinel; the practice driver distinguishes a stored −1 using explicit EMPTY status. long long arithmetic safely covers signed 32-bit pushed values, including INT_MIN and INT_MAX. The minimum field is uninitialized until first push or stale after last pop, but guarded methods never read it when empty. pop returns void.",
      "steps": [
        "On first push set mini=v.",
        "For v≥mini store v; otherwise store 2v−mini and update mini.",
        "A stored x<mini is an encoded marker: top returns mini, and pop restores old minimum as 2mini−x.",
        "Return real top/minimum only if nonempty."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "push",
          "start": 8,
          "end": 21
        },
        {
          "name": "pop",
          "start": 23,
          "end": 32
        },
        {
          "name": "top",
          "start": 34,
          "end": 44
        },
        {
          "name": "minElement",
          "start": 46,
          "end": 50
        },
        {
          "name": "isEmpty",
          "start": 52,
          "end": 54
        }
      ]
    }
  ],
  "sq-balanced": [
    {
      "id": "source-isvalid",
      "name": "Opening-bracket stack",
      "sourceName": "isValid",
      "start": 4,
      "end": 27,
      "time": "O(n)",
      "space": "O(n) stack + input copy",
      "idea": "Match each closing bracket against the most recent unmatched opening bracket.",
      "timeWhy": "Every character is visited once and each opening is popped at most once.",
      "spaceWhy": "The worst case stacks all n openings; string s is also passed by value.",
      "note": "Assumes bracket-only input; empty string is valid. Source driver uses token input; Arena can read an empty line.",
      "steps": [
        "Push each opening bracket.",
        "For a closer, reject if no opening exists.",
        "Check matching types and pop; reject any mismatch.",
        "Accept only when the stack is empty."
      ],
      "editorialIndex": 0
    }
  ],
  "sq-infix-postfix": [
    {
      "id": "source-infixtopostfix",
      "name": "Operator stack — shunting yard",
      "sourceName": "infixToPostfix",
      "start": 11,
      "end": 41,
      "time": "O(n)",
      "space": "O(n) stack, output and input copy",
      "idea": "Emit operands immediately and defer operators until precedence and associativity allow them to be emitted.",
      "timeWhy": "Each operator and parenthesis is pushed and popped at most once; priority lookup is constant time.",
      "spaceWhy": "Operator stack, result and by-value input all grow linearly.",
      "note": "Assumes syntactically valid binary input; malformed parentheses can call pop on empty stack. Equal-precedence ^ is right-associative.",
      "steps": [
        "Append ASCII letters or digits directly.",
        "Push opening parentheses; on closing parenthesis pop to matching opening.",
        "For an operator pop higher priority or equal priority unless the new operator is ^.",
        "Flush the remaining operator stack."
      ],
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "priority",
          "start": 5,
          "end": 10
        }
      ]
    }
  ],
  "sq-infix-prefix": [
    {
      "id": "source-infixtoprefix",
      "name": "Reverse, swap parentheses, modified postfix",
      "sourceName": "infixToPrefix",
      "start": 41,
      "end": 55,
      "time": "O(n)",
      "space": "O(n) stack, strings and input copy",
      "idea": "Reverse the input to produce prefix through a modified postfix pass with reversed associativity.",
      "timeWhy": "Reverse, parenthesis swap, one stack pass and final reverse each cost O(n).",
      "spaceWhy": "By-value input, the helper copy, result and operator stack use O(n) peak storage.",
      "note": "Only valid single-character operand expressions supported. Under reversed scanning the equal-precedence rule must be reversed; a^b^c gives ^a^bc and a-b-c gives --abc.",
      "steps": [
        "Reverse input and swap opening/closing parentheses.",
        "Run infixToPostfixModified, which pops equal priority ^ but not equal priority other operators.",
        "Flush remaining operators in the helper.",
        "Reverse its output to obtain prefix."
      ],
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "priority",
          "start": 5,
          "end": 10
        },
        {
          "name": "infixToPostfixModified",
          "start": 11,
          "end": 40
        }
      ]
    }
  ],
  "sq-prefix-infix": [
    {
      "id": "source-prefixtoinfix",
      "name": "Stack of partial strings",
      "sourceName": "prefixToInfix",
      "start": 5,
      "end": 31,
      "time": "O(n²) worst case",
      "space": "O(n) peak string storage including input/output",
      "idea": "Compose fully parenthesized infix from partial expressions stored as strings.",
      "timeWhy": "Each token is scanned once, but copying/concatenating a growing subtree can cost O(n) at each of O(n) operators. A skewed chain has quadratic total copies.",
      "spaceWhy": "Stack strings represent disjoint subtrees with total length O(n). Temporaries hold only the current operands and combined string, so peak is O(n), not cumulative allocation.",
      "note": "The source comment O(n) overlooks repeated string copies. Valid expressions only; malformed input can pop an empty stack. Practice uses expression-tree indices and a single traversal to emit in O(n).",
      "steps": [
        "Scan right to left.",
        "Push single-character operands as strings.",
        "For each operator pop left then right operand strings.",
        "Concatenate opening parenthesis, left string, operator, right string and closing parenthesis.",
        "Push combined expression and return final stack top."
      ]
    }
  ],
  "sq-postfix-infix": [
    {
      "id": "source-posttoinfix",
      "name": "Stack of partial strings",
      "sourceName": "postToInfix",
      "start": 5,
      "end": 31,
      "time": "O(n²) worst case",
      "space": "O(n) peak string storage including input/output",
      "idea": "Compose fully parenthesized infix from partial expressions stored as strings.",
      "timeWhy": "Each token is scanned once, but copying/concatenating a growing subtree can cost O(n) at each of O(n) operators. A skewed chain has quadratic total copies.",
      "spaceWhy": "Stack strings represent disjoint subtrees with total length O(n). Temporaries hold only the current operands and combined string, so peak is O(n), not cumulative allocation.",
      "note": "The source comment O(n) overlooks repeated string copies. Valid expressions only; malformed input can pop an empty stack. Practice uses expression-tree indices and a single traversal to emit in O(n).",
      "steps": [
        "Scan left to right.",
        "Push single-character operands as strings.",
        "For each operator pop right then left operand strings.",
        "Concatenate opening parenthesis, left string, operator, right string and closing parenthesis.",
        "Push combined expression and return final stack top."
      ]
    }
  ],
  "sq-postfix-prefix": [
    {
      "id": "source-posttoprefix",
      "name": "Stack of partial strings",
      "sourceName": "postToPrefix",
      "start": 5,
      "end": 31,
      "time": "O(n²) worst case",
      "space": "O(n) peak string storage including input/output",
      "idea": "Compose prefix from partial expressions stored as strings.",
      "timeWhy": "Each token is scanned once, but copying/concatenating a growing subtree can cost O(n) at each of O(n) operators. A skewed chain has quadratic total copies.",
      "spaceWhy": "Stack strings represent disjoint subtrees with total length O(n). Temporaries hold only the current operands and combined string, so peak is O(n), not cumulative allocation.",
      "note": "The source comment O(n) overlooks repeated string copies. Valid expressions only; malformed input can pop an empty stack. Practice uses expression-tree indices and a single traversal to emit in O(n).",
      "steps": [
        "Scan left to right.",
        "Push single-character operands as strings.",
        "For each operator pop right then left operand strings.",
        "Concatenate operator, left string and right string.",
        "Push combined expression and return final stack top."
      ]
    }
  ],
  "sq2-prefix-postfix": [
    {
      "id": "source-prefixtopostfix",
      "name": "Stack of partial strings",
      "sourceName": "prefixToPostfix",
      "start": 5,
      "end": 31,
      "time": "O(n²) worst case",
      "space": "O(n) peak string storage including input/output",
      "idea": "Compose postfix from partial expressions stored as strings.",
      "timeWhy": "Each token is scanned once, but copying/concatenating a growing subtree can cost O(n) at each of O(n) operators. A skewed chain has quadratic total copies.",
      "spaceWhy": "Stack strings represent disjoint subtrees with total length O(n). Temporaries hold only the current operands and combined string, so peak is O(n), not cumulative allocation.",
      "note": "The source comment O(n) overlooks repeated string copies. Valid expressions only; malformed input can pop an empty stack. Practice uses expression-tree indices and a single traversal to emit in O(n).",
      "steps": [
        "Scan right to left.",
        "Push single-character operands as strings.",
        "For each operator pop left then right operand strings.",
        "Concatenate left string, right string and operator.",
        "Push combined expression and return final stack top."
      ]
    }
  ],
  "sq2-nge-subset": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — locate then scan",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 25,
      "time": "O(n(m+1))",
      "space": "O(1) auxiliary + O(n) output",
      "idea": "For each value in A, locate its position in B and scan right to find the first strictly larger value.",
      "timeWhy": "Each of n queries may search all m entries and then scan up to m entries; even m=0 has n outputs.",
      "spaceWhy": "Only loop indices and the current best/sentinel are extra state; answer contains n values.",
      "note": "B must have distinct values for unambiguous lookup. The −1 sentinel collides with a real next greater value of −1; practice uses NONE for absence.",
      "steps": [
        "Find the query value in B with a forward scan.",
        "Start after its found position; stop at first larger value.",
        "If absent or no greater value, leave sentinel −1.",
        "Append one answer per query."
      ]
    },
    {
      "id": "source-better",
      "name": "Better — monotonic stack, linear query lookup",
      "sourceName": "better",
      "start": 29,
      "end": 52,
      "time": "O(m+n(m+1))",
      "space": "O(m) auxiliary + O(n) output",
      "idea": "Precompute next greater value for each B position but locate each A query using a full linear scan.",
      "timeWhy": "One O(m) monotonic scan, followed by n scans of all m positions. Each B value is pushed/popped at most once.",
      "spaceWhy": "Stack and nge array each contain at most m values. Output has up to n values under distinct B.",
      "note": "Absent query values produce no output at all (answer length can be smaller than n). Duplicate B values could produce multiple answers; current contract requires distinct B. −1 sentinel is ambiguous.",
      "steps": [
        "Scan B from right to left.",
        "Pop values ≤ current, record top or −1, push current.",
        "For each query scan B for matching value.",
        "Append precomputed answer at each matching index."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — monotonic stack + hash index",
      "sourceName": "optimal",
      "start": 57,
      "end": 85,
      "time": "O(n+m) expected; O((m+n)²) worst case",
      "space": "O(m+n) auxiliary worst case + O(n) output",
      "idea": "Precompute next greater values and map each B value to its position using a hash table.",
      "timeWhy": "Stack pass is O(m); hash insertions and lookups are expected O(1) each. Adversarial collisions can make each operation linear in table size, including inserted absent values.",
      "spaceWhy": "Stack and nge array require O(m); hash map may insert up to n additional absent keys via operator[], so O(m+n) worst-case space.",
      "note": "freq[absent] inserts index 0: for A=[7], B=[1,2], source incorrectly returns 2. If B is empty and A nonempty, accessing nge[0] is undefined. A real −1 also conflicts with missing sentinel. Practice uses checked lookup and NONE.",
      "steps": [
        "Scan B from right to left, removing ≤ candidates.",
        "Record next greater and map B value to its index.",
        "Read each A query using freq[query] and use that index into nge.",
        "Append its result."
      ]
    }
  ],
  "sq2-nge-circular": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — scan right",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 22,
      "time": "O(n²)",
      "space": "O(1) auxiliary + O(n) output",
      "idea": "Search from every position until the first strictly greater value appears.",
      "timeWhy": "There are n starts; each may inspect up to n−1 other positions.",
      "spaceWhy": "Only counters and sentinel are temporary; n results are returned.",
      "note": "The absence sentinel −1 is ambiguous when −1 is a valid result; Arena uses NONE.",
      "steps": [
        "Iterate each input position.",
        "Scan following positions with index modulo n, stopping before the starting position again.",
        "Stop at first strictly greater value and record it.",
        "Otherwise append −1."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — circular monotonic stack",
      "sourceName": "optimal",
      "start": 25,
      "end": 44,
      "time": "O(n)",
      "space": "O(n) stack + O(n) output",
      "idea": "Discard candidates that cannot become the next strictly greater value for a position further left.",
      "timeWhy": "Scan 2n virtual positions; each stack entry is pushed once and popped at most once.",
      "spaceWhy": "At most O(n) candidates and n output positions.",
      "note": "Empty input performs no iterations. A real −1 is indistinguishable from absence, so the independently runnable reference uses an explicit NONE marker.",
      "steps": [
        "Scan virtual positions from 2n−1 through zero (index modulo n).",
        "Pop candidates ≤ current value, excluding equals.",
        "Record stack top, or −1 if empty only on the real pass.",
        "Push current value."
      ]
    }
  ],
  "sq2-next-smaller": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — scan right",
      "sourceName": "bruteForce",
      "start": 6,
      "end": 22,
      "time": "O(n²)",
      "space": "O(1) auxiliary + O(n) output",
      "idea": "Search from every position until the first strictly smaller value appears.",
      "timeWhy": "There are n starts; each may inspect up to n−1 other positions.",
      "spaceWhy": "Only counters and sentinel are temporary; n results are returned.",
      "note": "The absence sentinel −1 is ambiguous when −1 is a valid result; Arena uses NONE.",
      "steps": [
        "Iterate each input position.",
        "Scan following positions to the end.",
        "Stop at first strictly smaller value and record it.",
        "Otherwise append −1."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — monotonic stack",
      "sourceName": "optimal",
      "start": 25,
      "end": 42,
      "time": "O(n)",
      "space": "O(n) stack + O(n) output",
      "idea": "Discard candidates that cannot become the next strictly smaller value for a position further left.",
      "timeWhy": "Scan n positions; each stack entry is pushed once and popped at most once.",
      "spaceWhy": "At most O(n) candidates and n output positions.",
      "note": "Empty input performs no iterations. A real −1 is indistinguishable from absence, so the independently runnable reference uses an explicit NONE marker.",
      "steps": [
        "Scan indices from right to left.",
        "Pop candidates ≥ current value, excluding equals.",
        "Record stack top, or −1 if empty.",
        "Push current value."
      ]
    }
  ],
  "sq2-count-greater": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — scan each queried suffix",
      "sourceName": "bruteForce",
      "start": 6,
      "end": 19,
      "time": "O(q(n+1))",
      "space": "O(1) auxiliary + O(q) output",
      "idea": "Count all strictly greater values after each queried index, not just the nearest greater.",
      "timeWhy": "Each of q queries scans at most n−1 trailing elements. The query loop itself costs O(q).",
      "spaceWhy": "One count and loop index; one result per query.",
      "note": "No index validation; valid indices are guaranteed. Fenwick-tree practice reference preprocesses all suffix counts in O(n log(n+1)+q).",
      "steps": [
        "Read a valid queried index i.",
        "Start at i+1 and inspect every later value.",
        "Increment only for strictly greater values.",
        "Append the count."
      ]
    }
  ],
  "sq2-rainwater": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — repeated boundary scans",
      "sourceName": "bruteForce",
      "start": 6,
      "end": 20,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "For each interior bar, find the maximum to its left and right and use their minimum as water level.",
      "timeWhy": "For each of O(n) interior indices, two max_element scans cover O(n) entries.",
      "spaceWhy": "Only scalar maxima, height difference and accumulator.",
      "note": "The accumulator and return type are int. Valid large heights can exceed INT_MAX; [10⁹,0,0,0,10⁹] traps 3×10⁹ and triggers signed overflow. The practice reference uses 64-bit arithmetic.",
      "steps": [
        "Iterate interior bar indices.",
        "Find highest bar strictly left and strictly right.",
        "Compute min(leftMax,rightMax)−height.",
        "Accumulate positive contributions."
      ]
    },
    {
      "id": "source-better",
      "name": "Better — prefix and suffix maxima",
      "sourceName": "better",
      "start": 22,
      "end": 55,
      "time": "O(n)",
      "space": "O(n) two arrays",
      "idea": "Precompute left and right maximum at every position to avoid repeated scanning.",
      "timeWhy": "Two running-maximum passes, suffix reverse and interior sum each cost O(n).",
      "spaceWhy": "Two n-entry vectors, named prefixSum/suffixSum but actually storing maxima.",
      "note": "The accumulator and return type are int. Valid large heights can exceed INT_MAX; [10⁹,0,0,0,10⁹] traps 3×10⁹ and triggers signed overflow. The practice reference uses 64-bit arithmetic. Source accesses a[0] and a[n−1] even when n=0, so empty input is undefined.",
      "steps": [
        "Build prefix maxima from first bar.",
        "Build suffix maxima from last bar and reverse to align indices.",
        "For each interior bar compute the limiting height.",
        "Accumulate positive water."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — two pointers",
      "sourceName": "optimal",
      "start": 58,
      "end": 88,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Process the side with the lower current boundary, using its running maximum.",
      "timeWhy": "Each step moves one pointer inward; at most n−1 iterations.",
      "spaceWhy": "Two pointers, two running maxima and one accumulator.",
      "note": "The accumulator and return type are int. Valid large heights can exceed INT_MAX; [10⁹,0,0,0,10⁹] traps 3×10⁹ and triggers signed overflow. The practice reference uses 64-bit arithmetic. Empty input exits without accessing the array.",
      "steps": [
        "Initialize inward pointers and running maxima to zero.",
        "If left height≤right height, update left maximum or add left deficit, then increment left.",
        "Otherwise process right analogously and decrement right.",
        "Return total when pointers meet."
      ]
    }
  ],
  "sq2-subarray-minimums": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — rolling minimum",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 18,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Extend each starting index while maintaining the minimum of the growing subarray.",
      "timeWhy": "n(n+1)/2 subarrays, with one constant min update per subarray.",
      "spaceWhy": "A running minimum and 64-bit sum; no subarray copies.",
      "note": "64-bit sum fits the bounds of this exact-sum lesson; no modulo is applied.",
      "steps": [
        "Choose the starting index.",
        "Initialize running minimum with its value.",
        "Extend right boundary one index at a time and update minimum.",
        "Accumulate the minimum for every subarray."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — asymmetric minimum boundaries",
      "sourceName": "optimal",
      "start": 55,
      "end": 69,
      "time": "O(n)",
      "space": "O(n) boundary arrays and stack",
      "idea": "Count subarrays assigned to each element as their minimum using two monotonic boundary scans.",
      "timeWhy": "Two linear scans, each pushing/popping each index at most once, plus one contribution pass.",
      "spaceWhy": "Two n-entry boundary vectors and helper stack require linear working storage.",
      "note": "Asymmetric duplicate handling assigns equal minima once to the leftmost tied minimum; do not make both inequalities strict. Exact signed sum, not modulo.",
      "steps": [
        "findNse finds next strictly smaller (pop ≥).",
        "findPsee finds previous smaller-or-equal (pop >).",
        "For each i multiply (i−previous) × (next−i) × a[i].",
        "Sum contributions using 64-bit multiplication."
      ],
      "helpers": [
        {
          "name": "findNse",
          "start": 20,
          "end": 35
        },
        {
          "name": "findPsee",
          "start": 37,
          "end": 52
        }
      ]
    }
  ],
  "sq2-asteroids": [
    {
      "id": "source-optimal",
      "name": "Stack — resolve opposing collisions",
      "sourceName": "optimal",
      "start": 4,
      "end": 29,
      "time": "O(n)",
      "space": "O(n) stack + output",
      "idea": "Maintain survivors in order and resolve incoming negative values against positive stack tops.",
      "timeWhy": "Each asteroid enters the stack at most once and each removed survivor is popped once; the final drain/reverse is linear.",
      "spaceWhy": "Stack holds at most n surviving entries and the returned vector at most n values.",
      "note": "abs(i) on INT_MIN cannot be represented in int; this valid contract value triggers undefined behavior. Practice widens to 64-bit before magnitude comparison. Zero is outside the stated input contract.",
      "steps": [
        "Push positive values directly.",
        "For a negative value, pop smaller positive tops until blocked or none remain.",
        "If equal magnitude, destroy both; if no positive top remains, push the negative survivor.",
        "Drain and reverse stack to preserve original order."
      ]
    }
  ],
  "sq2-subarray-ranges": [
    {
      "id": "source-optimal",
      "name": "Contribution counts — maximum minus minimum",
      "sourceName": "optimal",
      "start": 105,
      "end": 108,
      "time": "O(n)",
      "space": "O(n) auxiliary",
      "idea": "Compute the total of all subarray maxima and subtract the total of all minima.",
      "timeWhy": "Each of four boundary passes pushes/pops indices at most once; two linear contribution loops finish the sums.",
      "spaceWhy": "Boundary arrays and stacks are allocated by the helpers: O(n), despite their O(1) space comments.",
      "note": "Tie inequalities assign each equal extremum once. Maximum helper multiplies left*right as int before widening; it fits n≤1000 but should be widened earlier for larger general constraints.",
      "steps": [
        "For the minimum sum use next strictly smaller and previous smaller-or-equal.",
        "For the maximum sum use next strictly greater and previous greater-or-equal.",
        "Multiply left and right spans by each value; accumulate in long long.",
        "Subtract minimum sum from maximum sum."
      ],
      "helpers": [
        {
          "name": "findNse",
          "start": 5,
          "end": 20
        },
        {
          "name": "findPsee",
          "start": 22,
          "end": 37
        },
        {
          "name": "findMinimum",
          "start": 40,
          "end": 54
        },
        {
          "name": "findNme",
          "start": 55,
          "end": 70
        },
        {
          "name": "findPmee",
          "start": 72,
          "end": 87
        },
        {
          "name": "findMaximum",
          "start": 90,
          "end": 104
        }
      ]
    }
  ],
  "sq2-remove-k-digits": [
    {
      "id": "source-optimal",
      "name": "Greedy digit stack",
      "sourceName": "optimal",
      "start": 5,
      "end": 36,
      "time": "O(n)",
      "space": "O(n) stack, output and input copy",
      "idea": "Remove a larger previous digit when a smaller digit arrives while deletion budget is positive.",
      "timeWhy": "Each digit is pushed once and popped at most once; final draining and reversal are linear.",
      "spaceWhy": "By-value string, digit stack and result each need O(n) storage.",
      "note": "The source returns an empty string when every retained digit is zero or all are removed, rather than the required \"0\". E.g. 10,k=2 returns \"\". Practice returns canonical zero.",
      "steps": [
        "Read digits from left to right.",
        "While k>0 and top digit exceeds current digit, pop and decrement k.",
        "Skip leading zeroes whenever stack is empty; otherwise push current.",
        "Pop remaining trailing digits as budget permits, then drain and reverse."
      ]
    }
  ],
  "sq2-histogram": [
    {
      "id": "source-optimal",
      "name": "Nearest-smaller boundaries",
      "sourceName": "optimal",
      "start": 39,
      "end": 52,
      "time": "O(n)",
      "space": "O(n) two boundary arrays and stack",
      "idea": "For each bar find the maximal interval whose heights are all at least that bar.",
      "timeWhy": "Each boundary scan is amortized linear by pushing/popping each index once, then one area pass.",
      "spaceWhy": "Two n-entry boundary arrays and helper stack use linear storage.",
      "note": "Both sides may pop equal bars; overlapping equal-height intervals are harmless when taking maximum. Empty input returns INT_MIN because maxi starts at INT_MIN; practice requires zero.",
      "steps": [
        "Compute next strictly smaller indices (pop ≥).",
        "Compute previous strictly smaller indices (pop ≥).",
        "Width is next−previous−1; multiply by height using long long.",
        "Track maximum area over all bars."
      ],
      "helpers": [
        {
          "name": "findNse",
          "start": 4,
          "end": 19
        },
        {
          "name": "findPse",
          "start": 21,
          "end": 36
        }
      ]
    }
  ],
  "sq2-maximal-rectangle": [
    {
      "id": "source-maximalrectangle",
      "name": "Row histograms + nearest-smaller boundaries",
      "sourceName": "maximalRectangle",
      "start": 52,
      "end": 76,
      "time": "O(r(c+1))",
      "space": "O(c) auxiliary + O(rc) input matrix",
      "idea": "Build a histogram of consecutive ones ending at each row and compute its largest rectangle.",
      "timeWhy": "For r rows, update c heights and run two O(c) boundary passes and one area pass. Row iteration also costs O(r) when c=0.",
      "spaceWhy": "Height array and temporary boundary arrays/stacks have O(c) entries; input matrix is passed by reference.",
      "note": "Source expects a vector<vector<char>> with characters 0/1 and a rectangular matrix. Histogram helper returns int; area ≤10,000 under current constraints. Unlike the streamed reference, original driver materializes the full matrix.",
      "steps": [
        "Return zero for empty matrix.",
        "For each row increment consecutive-one heights, reset at zeros.",
        "Compute each bar area using strict-smaller left/right boundaries in findMaxHistogram.",
        "Keep the largest row-histogram result."
      ],
      "helpers": [
        {
          "name": "findNse",
          "start": 4,
          "end": 18
        },
        {
          "name": "findPse",
          "start": 20,
          "end": 34
        },
        {
          "name": "findMaxHistogram",
          "start": 36,
          "end": 50
        }
      ]
    }
  ],
  "sq2-window-max": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — scan every window",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 16,
      "time": "O((n−k+1)k) for 1≤k≤n",
      "space": "O(1) auxiliary + O(n−k+1) output",
      "idea": "Find a maximum by scanning each length-k window from scratch.",
      "timeWhy": "There are n−k+1 valid windows, each scanning k entries.",
      "spaceWhy": "Only current maximum and indices; returned vector holds one maximum per window.",
      "note": "For allowed empty case n=k=0, the outer loop executes once and returns INT_MIN rather than an empty result. Practice returns NONE.",
      "steps": [
        "Choose window start i from 0 through n−k.",
        "Initialize maximum to INT_MIN.",
        "Scan exactly k elements and update maximum.",
        "Append maximum and advance start."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — decreasing deque of indices",
      "sourceName": "optimal",
      "start": 19,
      "end": 40,
      "time": "O(n)",
      "space": "O(k) deque + O(n−k+1) output",
      "idea": "Maintain only in-window candidates that are not dominated by a later, greater-or-equal value.",
      "timeWhy": "Each index enters the deque once and leaves at most once through either end; O(n) total.",
      "spaceWhy": "At most k indices survive after expiry checks; output size equals number of windows.",
      "note": "Equal values keep the newer candidate, which expires later. Empty n=k=0 yields an empty vector. Valid positive k required on nonempty arrays.",
      "steps": [
        "Remove front indices outside the current window.",
        "Remove back indices whose value is ≤ incoming value.",
        "Push incoming index; deque front is the best candidate.",
        "After first full window append front value."
      ],
      "editorialIndex": 0
    }
  ],
  "sq2-stock-span": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — scan backward",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 19,
      "time": "O(n²)",
      "space": "O(1) auxiliary + O(n) output",
      "idea": "For each day count consecutive prior days whose price does not exceed today’s price.",
      "timeWhy": "In a nondecreasing sequence every day scans all predecessors; quadratic total.",
      "spaceWhy": "Index counters and current span; output stores n spans.",
      "note": "Equal prices are included. This is a DSA array exercise, not stock-price prediction.",
      "steps": [
        "Start at current day with span zero.",
        "Scan backward while price≤current price.",
        "Stop at first strictly greater price or beginning.",
        "Store the count."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — previous greater index",
      "sourceName": "optimal",
      "start": 40,
      "end": 49,
      "time": "O(n)",
      "space": "O(n) stack and boundary array + output",
      "idea": "Find the nearest strictly greater price to the left of each day.",
      "timeWhy": "The helper pops each index at most once and pushes once; subtracting boundaries in a second pass costs O(n).",
      "spaceWhy": "Previous-greater vector and stack both have O(n) entries; answer also has n spans.",
      "note": "Computes spans for a complete array, not an online next(price) API.",
      "steps": [
        "Scan left to right in findPge.",
        "Pop indices with price≤current price.",
        "Store nearest strictly greater index or −1, then push current index.",
        "Span at i is i−pge[i]."
      ],
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "findPge",
          "start": 21,
          "end": 37
        }
      ]
    }
  ],
  "sq2-celebrity": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — check each candidate",
      "sourceName": "bruteForce",
      "start": 15,
      "end": 32,
      "time": "O(n²) search",
      "space": "O(1)",
      "idea": "Check candidate row for knowing nobody and candidate column for being known by everyone else.",
      "timeWhy": "At most n candidates, each with up to n row and n column checks.",
      "spaceWhy": "Only loop indices and flags, excluding already-stored n×n matrix.",
      "note": "Returns −1 on empty input; assumes square binary matrix.",
      "steps": [
        "For each candidate check its off-diagonal row using helper.",
        "If the row satisfies the condition, scan its column.",
        "Ignore diagonal entries; require every other row to know candidate.",
        "Return first verified candidate or −1."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 13
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — eliminate then verify",
      "sourceName": "optimal",
      "start": 35,
      "end": 51,
      "time": "O(n) search after O(n²) input read",
      "space": "O(1) search auxiliary + O(n²) input matrix",
      "idea": "Eliminate one of two candidates with each knows query, then verify the single remaining candidate.",
      "timeWhy": "Each comparison increments top or decrements bottom; n−1 elimination steps plus one verification scan.",
      "spaceWhy": "Two scalar candidate indices and one verification cursor, excluding matrix storage.",
      "note": "Original returns 0 for an empty matrix (instead of −1), because no verification iterations run. Practice explicitly handles n=0. Diagonal is ignored.",
      "steps": [
        "Initialize top=0 and bottom=n−1.",
        "If top knows bottom, eliminate top; otherwise eliminate bottom.",
        "Verify candidate neither knows others nor is unknown by any other person.",
        "Return candidate or −1."
      ]
    }
  ],
  "sq2-lru-cache": [
    {
      "id": "source-lrucache",
      "name": "Hash map + doubly linked recency list",
      "sourceName": "LRUCache",
      "start": 4,
      "end": 85,
      "time": "O(1) expected per get/put; O(c) worst case",
      "space": "O(c) stored nodes/map + two sentinels",
      "idea": "Store keys in a hash map to their list nodes and keep most recently used entries next to a dummy head.",
      "timeWhy": "Hash lookup, insert and erase are expected constant time but worst-case linear in cache size. Each unlink and insertion uses fixed pointer changes. Constructor makes two sentinels.",
      "spaceWhy": "At capacity c the map and list contain up to c live entries and two heap sentinels. Fixed-size node fields include an unused cnt counter.",
      "note": "Capacity zero attempts to unlink the head sentinel, whose prev is null, causing undefined behavior. Miss sentinel −1 conflicts with a stored −1; practice distinguishes MISS. deleteNode only unlinks and does not free (eviction separately deletes). No destructor frees remaining nodes/sentinels and default copying aliases raw pointers.",
      "steps": [
        "Create head/tail sentinel nodes and connect them.",
        "On get hit, unlink found node and insert after head; return its value. On miss return −1.",
        "On put existing key, update value and refresh recency.",
        "On new key at capacity, erase and delete tail predecessor; allocate and insert new most-recent node."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "insertAfterHead",
          "start": 30,
          "end": 36
        },
        {
          "name": "deleteNode",
          "start": 38,
          "end": 43
        },
        {
          "name": "get",
          "start": 53,
          "end": 62
        },
        {
          "name": "put",
          "start": 64,
          "end": 84
        }
      ]
    }
  ],
  "bit-decimal-binary": [
    {
      "id": "source-decimaltobinary1",
      "name": "Modulo — explicit digit branch",
      "sourceName": "decimalToBinary1",
      "start": 7,
      "end": 22,
      "time": "O(w), w≤31 for nonnegative int",
      "space": "O(w) output; O(1) auxiliary",
      "idea": "Produce the least-significant binary digits first, then reverse their order.",
      "timeWhy": "For positive n there are floor(log₂ n)+1 digits. Halving takes one iteration per digit; reversing and amortized appends are linear in digit count.",
      "spaceWhy": "The returned string stores w characters; scalar n and loop state are constant-sized. String reversal is in place.",
      "note": "Negative input skips the loop and returns an empty string; positive input up to INT_MAX works. Source accepts signed int, whereas the Arena accepts all unsigned 32-bit values; the separate reference uses unsigned shifting.",
      "steps": [
        "Return \"0\" immediately if n is zero.",
        "Test n%2 and append 1 or 0 according to the remainder.",
        "Divide n by 2 using integer division. Repeat while n>0.",
        "Reverse the collected digits and return the string."
      ]
    },
    {
      "id": "source-decimaltobinary2",
      "name": "Modulo — character arithmetic",
      "sourceName": "decimalToBinary2",
      "start": 24,
      "end": 38,
      "time": "O(w), w≤31 for nonnegative int",
      "space": "O(w) output; O(1) auxiliary",
      "idea": "Produce the least-significant binary digits first, then reverse their order.",
      "timeWhy": "For positive n there are floor(log₂ n)+1 digits. Halving takes one iteration per digit; reversing and amortized appends are linear in digit count.",
      "spaceWhy": "The returned string stores w characters; scalar n and loop state are constant-sized. String reversal is in place.",
      "note": "For negative odd n, the remainder is −1 and the produced character is not a binary digit. Source accepts signed int, whereas the Arena accepts all unsigned 32-bit values; the separate reference uses unsigned shifting.",
      "steps": [
        "Return \"0\" immediately if n is zero.",
        "Append the character formed by n%2 + '0'.",
        "Divide n by 2; repeat while n is nonzero.",
        "Reverse the collected digits and return the string."
      ]
    },
    {
      "id": "source-decimaltobinary3",
      "name": "Low bit with AND — division",
      "sourceName": "decimalToBinary3",
      "start": 40,
      "end": 54,
      "time": "O(w), w≤31 for nonnegative int",
      "space": "O(w) output; O(1) auxiliary",
      "idea": "Produce the least-significant binary digits first, then reverse their order.",
      "timeWhy": "For positive n there are floor(log₂ n)+1 digits. Halving takes one iteration per digit; reversing and amortized appends are linear in digit count.",
      "spaceWhy": "The returned string stores w characters; scalar n and loop state are constant-sized. String reversal is in place.",
      "note": "Negative values are not valid unsigned words in this algorithm; signed division truncates toward zero, so it does not produce the 32-bit representation. Source accepts signed int, whereas the Arena accepts all unsigned 32-bit values; the separate reference uses unsigned shifting.",
      "steps": [
        "Return \"0\" immediately if n is zero.",
        "Append (n & 1)+'0', using only the low bit.",
        "Divide n by 2; repeat while n is nonzero.",
        "Reverse the collected digits and return the string."
      ]
    },
    {
      "id": "source-decimaltobinary4",
      "name": "Low bit and right shift",
      "sourceName": "decimalToBinary4",
      "start": 57,
      "end": 71,
      "time": "O(w), w≤31 for nonnegative int",
      "space": "O(w) output; O(1) auxiliary",
      "idea": "Produce the least-significant binary digits first, then reverse their order.",
      "timeWhy": "For positive n there are floor(log₂ n)+1 digits. Halving takes one iteration per digit; reversing and amortized appends are linear in digit count.",
      "spaceWhy": "The returned string stores w characters; scalar n and loop state are constant-sized. String reversal is in place.",
      "note": "On an arithmetic right-shift implementation, negative signed n can reach −1 and loop indefinitely. Do not use this signed loop for the upper half of the uint32_t range. Source accepts signed int, whereas the Arena accepts all unsigned 32-bit values; the separate reference uses unsigned shifting.",
      "steps": [
        "Return \"0\" immediately if n is zero.",
        "Append (n & 1)+'0'.",
        "Shift n right by one bit; repeat while n is nonzero.",
        "Reverse the collected digits and return the string."
      ]
    }
  ],
  "bit-binary-decimal": [
    {
      "id": "source-binarytodecimal1",
      "name": "Right to left — place values",
      "sourceName": "binaryToDecimal1",
      "start": 5,
      "end": 19,
      "time": "O(w)",
      "space": "O(w) by-value input copy; O(1) working state",
      "idea": "Add positional powers of two for each set digit.",
      "timeWhy": "Scan w digits; each iteration updates a scalar power and maybe adds it to ans.",
      "spaceWhy": "The signature copies the w-character string; beyond the input copy only the accumulator, position and current power are needed.",
      "note": "Even a 31-character string causes signed overflow from the final power*=2 on a 32-bit int, including leading-zero strings. Safe for at most 30 digits; reference supports all 32 bits using unsigned arithmetic.",
      "steps": [
        "Initialize ans=0 and power=1.",
        "Scan from the rightmost digit to the left.",
        "If current digit is 1 add power; double power after every digit.",
        "Return the final integer."
      ]
    },
    {
      "id": "source-binarytodecimal2",
      "name": "Left to right — Horner evaluation",
      "sourceName": "binaryToDecimal2",
      "start": 21,
      "end": 29,
      "time": "O(w)",
      "space": "O(w) by-value input copy; O(1) working state",
      "idea": "Maintain the value of the prefix read so far, doubling then adding the newest binary digit.",
      "timeWhy": "One constant multiplication and addition per input digit.",
      "spaceWhy": "The input string is copied by value; excluding that copy the accumulator is the only growing numeric value, a fixed-width int.",
      "note": "Signed int overflows for valid unsigned inputs above INT_MAX. Leading zeros are harmless when the decoded value fits; binary-only syntax is assumed. Reference widens/uses uint32_t.",
      "steps": [
        "Start ans at zero.",
        "Read the next binary character and convert it to 0 or 1.",
        "Replace ans with 2*ans+digit.",
        "After all digits return ans."
      ]
    }
  ],
  "bit-complements": [
    {
      "id": "source-main",
      "name": "Demonstration — NOT and add one",
      "sourceName": "main",
      "start": 4,
      "end": 15,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Show the one’s complement and two’s complement of the fixed signed integer 5.",
      "timeWhy": "The demo computes one inversion, one addition and prints two fixed-width integers.",
      "spaceWhy": "Only n, ones and twos are fixed-width scalar variables.",
      "note": "The original demonstrates a fixed example and prints signed decimal labels. The Arena reads an arbitrary word and prints unsigned results 4294967290 and 4294967291 for 5; use the reference for that contract. Unsigned addition handles wraparound safely.",
      "steps": [
        "Set n=5.",
        "Compute ones=~n, flipping every bit.",
        "Compute twos=ones+1.",
        "Print the signed results (−6 and −5 on the normal 32-bit two’s-complement platform)."
      ],
      "sourceKind": "demo"
    }
  ],
  "bit-operators": [
    {
      "id": "source-main",
      "name": "Demonstration — operator truth tables and shifts",
      "sourceName": "main",
      "start": 4,
      "end": 33,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Use fixed operands 5 and 3 to demonstrate how standard bitwise operators act on a word.",
      "timeWhy": "The example performs a fixed number of bitwise operations and prints fixed-size results.",
      "spaceWhy": "Only two fixed-width integer inputs and temporary arithmetic values.",
      "note": "This is a hard-coded demonstration, not a parameterized solver. Multiplication/division equivalence of shift examples requires suitable operand/range; signed negative and overflowing shifts need care. Arena uses uint32_t and a valid input shift k, including k=31.",
      "steps": [
        "Apply AND, OR and XOR to a=5 and b=3, giving 1, 7 and 6.",
        "NOT flips every bit of a, giving signed −6 on a two’s-complement platform.",
        "Left shift the small positive operand by 1 and 2 to give 10 and 20.",
        "Right shift by 1 and 2 to give 2 and 1."
      ],
      "sourceKind": "demo"
    }
  ],
  "bit-xor-swap": [
    {
      "id": "source-main",
      "name": "Demonstration — three XOR assignments",
      "sourceName": "main",
      "start": 4,
      "end": 15,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Swap distinct scalar storage locations using XOR cancellation instead of an explicit temporary.",
      "timeWhy": "Exactly three XOR assignments plus printing fixed example values.",
      "spaceWhy": "No extra word beyond the two original variables.",
      "note": "Hard-coded demonstration works for equal values in distinct variables too, but aliasing the very same storage location would zero it; std::swap is clearer in general code. Reference reads arbitrary unsigned operands.",
      "steps": [
        "Initialize separate variables a=5 and b=6.",
        "Set a=a^b, storing the combined XOR.",
        "Set b=a^b, recovering original a via b^b=0.",
        "Set a=a^b, recovering original b; print 6 5."
      ],
      "sourceKind": "demo"
    }
  ],
  "bit-check-bit": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — reversed digit string",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 16,
      "time": "O(w), w≤31 for nonnegative int",
      "space": "O(w) digit string",
      "idea": "Read the bits from least significant upward and index that reversed representation.",
      "timeWhy": "At most w iterations and one final range check/index read.",
      "spaceWhy": "The temporary binary string holds w digits, unlike direct masks.",
      "note": "Signed negative input can loop forever with arithmetic right shift; cannot handle upper unsigned half by casting to int. k must be nonnegative; usual unsigned size comparison rejects negative k but is not an explicit validation.",
      "steps": [
        "While n is nonzero append (n&1)+'0'.",
        "Right-shift n by one after each digit.",
        "If k is beyond the stored digits return false.",
        "Otherwise test ans[k] for 1."
      ]
    },
    {
      "id": "source-optimal1",
      "name": "Direct — one-hot left shift mask",
      "sourceName": "optimal1",
      "start": 19,
      "end": 21,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Test overlap of the input word with a mask that contains only bit k.",
      "timeWhy": "One shift, one AND and one comparison.",
      "spaceWhy": "Only fixed-width operands and temporary mask.",
      "note": "Assumes valid bit index and 32-bit int. 1<<31 reaches the sign bit; signed conversion/representation and shift semantics depend on language version and platform. Use uint32_t{1}<<k for a portable unsigned word and ensure 0≤k<32.",
      "steps": [
        "Construct mask 1<<k.",
        "AND n with the mask to erase other positions.",
        "Return whether the result is nonzero."
      ]
    },
    {
      "id": "source-optimal2",
      "name": "Direct — shift right then mask",
      "sourceName": "optimal2",
      "start": 24,
      "end": 26,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Move the requested position to the least-significant position and isolate it.",
      "timeWhy": "One right shift, one AND, one comparison.",
      "spaceWhy": "Constant scalar storage.",
      "note": "Source operates on signed int so high unsigned words do not fit. Arithmetic right shifts still expose the original selected bit for valid k on two’s-complement platforms, but reference uses logical uint32_t shifts. Negative or excessive shifts are undefined.",
      "steps": [
        "Shift n right by k.",
        "Apply AND with 1 to isolate the bit at position zero.",
        "Return true if the bit is nonzero."
      ]
    }
  ],
  "bit-even-odd": [
    {
      "id": "source-checkodd",
      "name": "Odd — isolate low bit",
      "sourceName": "checkOdd",
      "start": 4,
      "end": 6,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Parity is determined by the least significant bit of a binary integer.",
      "timeWhy": "One bitwise AND, with logical negation if testing evenness.",
      "spaceWhy": "A fixed-width integer and boolean result.",
      "note": "Works for negative and positive signed integers on the normal two’s-complement platform, including INT_MIN and zero. Reference explicitly masks the unsigned word.",
      "steps": [
        "Read the signed integer n.",
        "Evaluate (n&1).",
        "Return true when the low bit equals one."
      ]
    },
    {
      "id": "source-checkeven",
      "name": "Even — negate low bit",
      "sourceName": "checkEven",
      "start": 8,
      "end": 10,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Parity is determined by the least significant bit of a binary integer.",
      "timeWhy": "One bitwise AND, with logical negation if testing evenness.",
      "spaceWhy": "A fixed-width integer and boolean result.",
      "note": "Works for negative and positive signed integers on the normal two’s-complement platform, including INT_MIN and zero. Reference explicitly masks the unsigned word.",
      "steps": [
        "Read the signed integer n.",
        "Evaluate !(n&1).",
        "Return true when the low bit equals zero."
      ]
    }
  ],
  "bit-power-of-two": [
    {
      "id": "source-checknumber",
      "name": "Positive check + clear lowest set bit",
      "sourceName": "checkNumber",
      "start": 4,
      "end": 6,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "A positive power of two has exactly one set bit, so n&(n−1) is zero.",
      "timeWhy": "One ordered positivity test and at most one subtraction and AND.",
      "spaceWhy": "Only scalar values; no arrays or loops.",
      "note": "Short-circuit guard handles zero and INT_MIN safely. Signed int excludes valid positive 2³¹ (2147483648) in the Arena. Reference accepts the wider input domain.",
      "steps": [
        "Reject n≤0 before evaluating n−1.",
        "For positive n, subtract one, which flips the lowest set bit and trailing zeros.",
        "Check whether AND of n and n−1 is zero."
      ]
    }
  ],
  "bit-set-bit": [
    {
      "id": "source-optimal",
      "name": "OR — set one bit",
      "sourceName": "optimal",
      "start": 4,
      "end": 6,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "OR with a one-hot mask: OR with 1 forces a bit to 1; OR with 0 preserves it.",
      "timeWhy": "Construct one mask and apply a fixed number of bitwise operations.",
      "spaceWhy": "No additional array; fixed-width operands and temporary mask.",
      "note": "Idempotent: applying twice is the same as once. Source uses signed int; setting/toggling bit 31 may yield a negative signed result, and input >INT_MAX is outside signed range. Invalid shift counts are undefined. Arena uses uint32_t for full word and unsigned decimal output.",
      "steps": [
        "Validate the intended bit index externally (0 through 31 for a 32-bit word).",
        "Construct mask 1<<k.",
        "Apply n ",
        " mask; the target becomes 1 regardless of its old value.",
        "Return the transformed word."
      ]
    }
  ],
  "bit-clear-bit": [
    {
      "id": "source-optimal",
      "name": "AND NOT — clear one bit",
      "sourceName": "optimal",
      "start": 4,
      "end": 6,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Invert a one-hot mask, then AND: zero at the selected bit clears only that bit.",
      "timeWhy": "Construct one mask and apply a fixed number of bitwise operations.",
      "spaceWhy": "No additional array; fixed-width operands and temporary mask.",
      "note": "Already-clear bits stay clear. Source uses signed int; setting/toggling bit 31 may yield a negative signed result, and input >INT_MAX is outside signed range. Invalid shift counts are undefined. Arena uses uint32_t for full word and unsigned decimal output.",
      "steps": [
        "Validate the intended bit index externally (0 through 31 for a 32-bit word).",
        "Construct mask 1<<k.",
        "Apply n & ~mask; other positions are ANDed with 1.",
        "Return the transformed word."
      ]
    }
  ],
  "bit-toggle-bit": [
    {
      "id": "source-optimal",
      "name": "XOR — flip one bit",
      "sourceName": "optimal",
      "start": 4,
      "end": 6,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "XOR with 1 flips that position and XOR with 0 leaves other positions unchanged.",
      "timeWhy": "Construct one mask and apply a fixed number of bitwise operations.",
      "spaceWhy": "No additional array; fixed-width operands and temporary mask.",
      "note": "Applying the same toggle twice restores the word. Source uses signed int; setting/toggling bit 31 may yield a negative signed result, and input >INT_MAX is outside signed range. Invalid shift counts are undefined. Arena uses uint32_t for full word and unsigned decimal output.",
      "steps": [
        "Validate the intended bit index externally (0 through 31 for a 32-bit word).",
        "Construct mask 1<<k.",
        "Apply n ^ mask; target changes from 0 to 1 or 1 to 0.",
        "Return the transformed word."
      ]
    }
  ],
  "bit-set-rightmost-unset": [
    {
      "id": "source-optimal",
      "name": "OR with successor",
      "sourceName": "optimal",
      "start": 4,
      "end": 6,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Adding one clears trailing ones and sets the first zero; OR restores the trailing ones while retaining the newly set bit.",
      "timeWhy": "Exactly one addition and one OR.",
      "spaceWhy": "Fixed-width scalar computation.",
      "note": "Signed n+1 overflows at INT_MAX, a valid Arena word. Use uint32_t addition to safely wrap at all-ones input; then OR returns unchanged all ones.",
      "steps": [
        "Take n+1.",
        "The addition carries over trailing ones and turns the rightmost zero into one.",
        "OR with original n to preserve all original ones.",
        "Return the result."
      ]
    }
  ],
  "bit-clear-rightmost-set": [
    {
      "id": "source-optimal",
      "name": "AND with predecessor",
      "sourceName": "optimal",
      "start": 4,
      "end": 6,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Subtracting one clears the lowest one bit and turns trailing zeros to ones; AND removes only the lowest set bit.",
      "timeWhy": "Exactly one subtraction and one AND.",
      "spaceWhy": "Only fixed-width operands.",
      "note": "For n=0 source returns zero on the normal two’s-complement platform. Signed INT_MIN−1 overflows if high-bit-only unsigned input is represented as signed INT_MIN. Use unsigned subtraction (well-defined wraparound) for the full contract.",
      "steps": [
        "Compute n−1.",
        "The lowest one becomes zero and all lower zeros become one.",
        "AND with n; higher original bits stay the same and the lowest one is cleared.",
        "Return the resulting word."
      ]
    }
  ],
  "bit-popcount": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — modulo and division",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 14,
      "time": "O(w), w≤31 for nonnegative int",
      "space": "O(1)",
      "idea": "Count odd remainders while repeatedly dividing a nonnegative integer by two.",
      "timeWhy": "For positive n, there is one iteration per binary digit and no nested work.",
      "spaceWhy": "A counter and the changing integer, both fixed-width.",
      "note": "Negative signed remainders can be −1 and fail the equality test; not a 32-bit unsigned popcount for high-bit words.",
      "steps": [
        "Set count to zero.",
        "When n%2==1 increment count.",
        "Divide n by two repeatedly until zero.",
        "Return the count."
      ]
    },
    {
      "id": "source-optimal1",
      "name": "Shift scan — AND the lowest bit",
      "sourceName": "optimal1",
      "start": 17,
      "end": 26,
      "time": "O(w), w≤31 for nonnegative int",
      "space": "O(1)",
      "idea": "Read each bit of a nonnegative integer with AND and shift one position each iteration.",
      "timeWhy": "One iteration per bit up to the most significant one, at most 31 for nonnegative signed int.",
      "spaceWhy": "Uses just n and count.",
      "note": "Negative signed n may eventually remain −1 under arithmetic right shift and never terminate. Reference uses unsigned words.",
      "steps": [
        "Set count to zero.",
        "Add n&1 to count.",
        "Shift n right by one.",
        "Repeat until n is zero and return count."
      ]
    },
    {
      "id": "source-optimal2",
      "name": "Brian Kernighan — clear lowest set bit",
      "sourceName": "optimal2",
      "start": 30,
      "end": 39,
      "time": "O(popcount(n)), ≤31 iterations for nonnegative int",
      "space": "O(1)",
      "idea": "Remove exactly one set bit each iteration instead of scanning zero bits.",
      "timeWhy": "n&(n−1) reduces the number of set bits by one. The loop runs exactly as many times as the original popcount.",
      "spaceWhy": "Only a fixed-width counter and the changing word.",
      "note": "Signed n−1 can overflow when n reaches INT_MIN on a high-bit word. The unsigned reference safely handles all 32 bits; do not execute source with negative n.",
      "steps": [
        "Initialize count=0.",
        "While n is nonzero replace it by n&(n−1).",
        "Increment count after each removal.",
        "Return count when no ones remain."
      ]
    },
    {
      "id": "source-buildinmethod",
      "name": "Compiler built-in popcount",
      "sourceName": "buildInMethod",
      "start": 42,
      "end": 44,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Delegate population count of the unsigned int representation to the compiler builtin.",
      "timeWhy": "For fixed 32-bit width the implementation has bounded cost; compiler may use a CPU instruction or a software routine, not necessarily one instruction.",
      "spaceWhy": "One input word and scalar return; no growing storage.",
      "note": "GNU/Clang-specific builtin; comment claiming long long is misleading (__builtin_popcountll is the 64-bit variant). With 32-bit int, negative signed input converted to unsigned counts high bits, but the API is signed; use std::popcount(uint32_t) in portable C++20.",
      "steps": [
        "Pass the integer to __builtin_popcount.",
        "The builtin converts to unsigned int and counts all its 1 bits.",
        "Return the count."
      ]
    }
  ],
  "bit-min-bit-flips": [
    {
      "id": "source-optimal",
      "name": "XOR then low-bit scan",
      "sourceName": "optimal",
      "start": 4,
      "end": 17,
      "time": "O(w), w≤31 for nonnegative XOR",
      "space": "O(1)",
      "idea": "XOR identifies all differing positions, and counting its ones gives the exact Hamming distance.",
      "timeWhy": "The XOR is constant work. Subsequent loop shifts through up to w significant positions, not just the number of ones.",
      "spaceWhy": "One changing XOR word and counter.",
      "note": "A high-bit difference makes signed ans negative; arithmetic right shift may loop forever. Reference counts an unsigned XOR using Kernighan’s algorithm over the full 32-bit domain.",
      "steps": [
        "Compute start^goal, making differing bits one.",
        "While XOR word is nonzero add its low bit to count.",
        "Right-shift the word by one.",
        "Return count."
      ]
    }
  ],
  "bit2-single-number-i": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — count each value",
      "sourceName": "bruteForce",
      "start": 18,
      "end": 34,
      "time": "O(n²)",
      "space": "O(1) auxiliary",
      "idea": "For each array position, count how many occurrences its value has in the entire array.",
      "timeWhy": "There are n possible starting positions and an O(n) whole-array scan for each. Early return may speed up the single-result variants, but worst case is quadratic.",
      "spaceWhy": "Only indices and scalar counts; returns one scalar.",
      "note": "Assumes all other values occur twice. No mutation; fallback −1 is not needed under valid contract.",
      "steps": [
        "Pick an array element.",
        "Count matching values by scanning the entire array.",
        "If count is one, return the value.",
        "Continue until the guaranteed single value is found."
      ]
    },
    {
      "id": "source-better",
      "name": "Better — hash frequencies",
      "sourceName": "better",
      "start": 43,
      "end": 56,
      "time": "O(n) expected; O(n²) worst case",
      "space": "O(n) hash map",
      "idea": "Count frequency of every distinct value and retrieve the value(s) whose frequency is one.",
      "timeWhy": "n expected constant-time hash updates plus a scan of at most n distinct keys. Collisions can make individual operations linear.",
      "spaceWhy": "A hash map of up to n distinct keys and counts.",
      "note": "Works for signed integers, including extrema. Hash performance is expected, not guaranteed.",
      "steps": [
        "Create an empty unordered_map.",
        "For each value increment its frequency.",
        "Scan stored pairs for count==1.",
        "Return the unique key."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — XOR cancellation",
      "sourceName": "optimal",
      "start": 65,
      "end": 73,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "XOR all values; each duplicate pair cancels to zero, leaving the unique value.",
      "timeWhy": "One fixed-width XOR per array element.",
      "spaceWhy": "Only one XOR accumulator, with input passed by reference.",
      "note": "Works on negative signed values as well as INT_MIN; no arithmetic negation or shift is involved. Requires exactly one singleton and every other value appearing twice.",
      "steps": [
        "Initialize xorr=0.",
        "XOR each value into the accumulator.",
        "Use associativity and x^x=0 to cancel every duplicate pair.",
        "Return the only uncancelled word."
      ],
      "editorialIndex": 0
    }
  ],
  "bit2-single-number-ii": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — count each value",
      "sourceName": "bruteForce",
      "start": 18,
      "end": 34,
      "time": "O(n²)",
      "space": "O(1) auxiliary",
      "idea": "For each array position, count how many occurrences its value has in the entire array.",
      "timeWhy": "There are n possible starting positions and an O(n) whole-array scan for each. Early return may speed up the single-result variants, but worst case is quadratic.",
      "spaceWhy": "Only indices and scalar counts; returns one scalar.",
      "note": "Assumes all other values occur three times. No mutation; fallback −1 is not needed under valid contract.",
      "steps": [
        "Pick an array element.",
        "Count matching values by scanning the entire array.",
        "If count is one, return the value.",
        "Continue until the guaranteed single value is found."
      ]
    },
    {
      "id": "source-better",
      "name": "Better — hash frequencies",
      "sourceName": "better",
      "start": 43,
      "end": 56,
      "time": "O(n) expected; O(n²) worst case",
      "space": "O(n) hash map",
      "idea": "Count frequency of every distinct value and retrieve the value(s) whose frequency is one.",
      "timeWhy": "n expected constant-time hash updates plus a scan of at most n distinct keys. Collisions can make individual operations linear.",
      "spaceWhy": "A hash map of up to n distinct keys and counts.",
      "note": "Works for signed integers, including extrema. Hash performance is expected, not guaranteed.",
      "steps": [
        "Create an empty unordered_map.",
        "For each value increment its frequency.",
        "Scan stored pairs for count==1.",
        "Return the unique key."
      ]
    },
    {
      "id": "source-better2",
      "name": "Bit counts modulo three",
      "sourceName": "better2",
      "start": 65,
      "end": 83,
      "time": "O(32n), i.e. O(n) for 32-bit words",
      "space": "O(1)",
      "idea": "Count each bit position across all values independently; triplicates contribute multiples of three.",
      "timeWhy": "32 passes over n integers, with constant work per bit. General w-bit time is O(wn).",
      "spaceWhy": "One bit count, output accumulator, and loop counters; no per-value frequency map.",
      "note": "Source assumes 32-bit int and uses a signed mask at the sign bit (1<<31); portability depends on language version/representation. On tested 32-bit GNU C++ it reconstructs INT_MIN. Use unsigned masks for explicit full-word portability.",
      "steps": [
        "Iterate bit positions 0 through 31.",
        "For each bit count values whose AND with 1<<bit is nonzero.",
        "If count%3==1, set that bit in ans.",
        "Return the reconstructed signed value."
      ]
    },
    {
      "id": "source-better3",
      "name": "Sorting — flawed adjacent transition",
      "sourceName": "better3",
      "start": 94,
      "end": 106,
      "time": "O(n log n)",
      "space": "O(log n) conventional std::sort recursion",
      "idea": "Sort all values, then return the value immediately before the first change between adjacent values.",
      "timeWhy": "std::sort guarantees O(n log n) comparisons; following scan is O(n). The original comment claiming a separate O(32n) sort worst case is incorrect.",
      "spaceWhy": "Sort mutates the caller vector in place; a conventional introsort implementation uses logarithmic recursion stack, not guaranteed constant auxiliary space.",
      "note": "Incorrect for valid [1,1,1,2]: returns 1 rather than 2. A correct grouping method must skip triplicates and identify the singleton, not return any first boundary. Practice uses bitmask state and does not mutate input.",
      "steps": [
        "Sort nums ascending.",
        "Compare adjacent positions starting at index 1.",
        "At first unequal pair return the previous value without checking its frequency.",
        "If all equal, return the final value."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — two modulo-three masks",
      "sourceName": "optimal",
      "start": 145,
      "end": 155,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Track bit positions seen once and twice modulo three using two disjoint masks, simulating each bit’s three-state counter.",
      "timeWhy": "Each input triggers a fixed pair of XOR/AND/NOT expressions.",
      "spaceWhy": "Two fixed-width bit masks, no arrays.",
      "note": "The update order is essential: twos relies on updated ones. All 32 signed bit positions participate, including the sign bit; exact triplicate contract required.",
      "steps": [
        "Initialize ones and twos to zero.",
        "Update ones=(ones^value)&~twos.",
        "Update twos=(twos^value)&~ones using the newly updated ones.",
        "After the third occurrence of any bit it has cleared from both masks; return ones."
      ],
      "editorialIndex": 0
    }
  ],
  "bit2-single-number-iii": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — count each value",
      "sourceName": "bruteForce",
      "start": 19,
      "end": 37,
      "time": "O(n²)",
      "space": "O(1) auxiliary + two-value output",
      "idea": "For each array position, count how many occurrences its value has in the entire array.",
      "timeWhy": "There are n possible starting positions and an O(n) whole-array scan for each. Early return may speed up the single-result variants, but worst case is quadratic.",
      "spaceWhy": "Only indices and scalar counts; result vector holds exactly two values under the contract.",
      "note": "Assumes all other values occur twice. Results are in input order, not guaranteed ascending; Arena requires sorted output.",
      "steps": [
        "Pick an array element.",
        "Count matching values by scanning the entire array.",
        "If count is one, append its value.",
        "Continue for all elements and return the collected uniques."
      ]
    },
    {
      "id": "source-better",
      "name": "Better — hash frequencies",
      "sourceName": "better",
      "start": 45,
      "end": 60,
      "time": "O(n) expected; O(n²) worst case",
      "space": "O(n) hash map + two-value output",
      "idea": "Count frequency of every distinct value and retrieve the value(s) whose frequency is one.",
      "timeWhy": "n expected constant-time hash updates plus a scan of at most n distinct keys. Collisions can make individual operations linear.",
      "spaceWhy": "A hash map of up to n distinct keys and counts; two output values under the contract.",
      "note": "Works for signed integers, including extrema. Hash iteration is unordered, whereas Arena requires ascending signed order.",
      "steps": [
        "Create an empty unordered_map.",
        "For each value increment its frequency.",
        "Scan stored pairs for count==1.",
        "Append both unique keys and return the vector."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — XOR partition by distinguishing bit",
      "sourceName": "optimal",
      "start": 69,
      "end": 122,
      "time": "O(n)",
      "space": "O(1) auxiliary + two-value output",
      "idea": "XOR all values to obtain a^b, then use its lowest set bit to split duplicate pairs into the same bucket and the singleton values into different buckets.",
      "timeWhy": "Two complete array scans and constant-time mask extraction.",
      "spaceWhy": "Two bucket accumulators and a mask, with two returned values.",
      "note": "Unsigned lowbit handles xorr==INT_MIN; conversion of an unsigned sign-bit-only mask back to int depends on language version/platform. Tested GNU 32-bit int produces the intended mask. Bucket order is not sorted (e.g. input [2,3] returns [3,2]); reference explicitly returns ascending signed values.",
      "steps": [
        "XOR all elements into xorr.",
        "Compute low bit using unsigned xorr & (−unsigned xorr), avoiding signed negation overflow.",
        "XOR each element into the bucket selected by the mask bit.",
        "Return {xorr1,xorr0}; each bucket cancels duplicate pairs."
      ]
    }
  ],
  "bit2-subsets": [
    {
      "id": "source-optimal",
      "name": "Bitmask enumeration — store power set",
      "sourceName": "optimal",
      "start": 6,
      "end": 26,
      "time": "O(1+n·2ⁿ)",
      "space": "O(n·2ⁿ) output; O(n) temporary subset",
      "idea": "Each of 2ⁿ bitmasks describes exactly one subset of positions.",
      "timeWhy": "The outer loop visits 2ⁿ masks and the inner loop tests n positions per mask. Across all subsets, n·2^(n−1) elements are produced when n>0, plus cost of copying each subset.",
      "spaceWhy": "The result stores 2ⁿ vectors and Θ(n·2ⁿ) elements for n>0; the temporary list can hold n values.",
      "note": "n≤8 in Arena makes shifts safe; larger n must respect word width and exponential resource growth. Input duplicates would produce duplicate value-subsets; current contract is distinct values. The reference streams output directly instead of keeping a power-set vector.",
      "steps": [
        "Compute 1<<n total masks.",
        "For each mask, start an empty vector.",
        "Scan indices 0..n−1 and append arr[i] if its bit is set.",
        "Copy the vector into the result and return the complete power set."
      ]
    }
  ],
  "bit2-binary-power": [
    {
      "id": "source-mypow",
      "name": "Binary exponentiation — repeated squaring",
      "sourceName": "myPow",
      "start": 14,
      "end": 47,
      "time": "O(log₂(|n|+1)+1)",
      "space": "O(1)",
      "idea": "Maintain a result accumulator and repeatedly square the base, consuming one exponent bit per iteration.",
      "timeWhy": "After widening and normalizing sign, the exponent halves each iteration. Each set bit needs one multiply and each iteration squares the base.",
      "spaceWhy": "Fixed-width exponent, double base and result accumulator.",
      "note": "Assumes zero base never has negative exponent; exponent 0 returns 1, including 0^0 under this task’s convention. Floating-point operations approximate real powers; practice restricts rounding-sensitive and unbounded outputs.",
      "steps": [
        "Widen n to long long before taking magnitude, handling INT_MIN.",
        "For negative n replace x by 1/x and negate the widened exponent.",
        "If exponent low bit is one multiply result by current base.",
        "Square base and shift exponent right until zero; return result."
      ],
      "editorialIndex": 0
    }
  ],
  "bit2-xor-one-to-n": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — accumulate XOR",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 13,
      "time": "O(n+1)",
      "space": "O(1)",
      "idea": "Accumulate XOR from 1 through n in order.",
      "timeWhy": "Exactly n XOR iterations for nonnegative n, with constant setup.",
      "spaceWhy": "Only loop index and XOR accumulator.",
      "note": "Only signed int inputs accepted; when n=INT_MAX the loop increment i++ overflows at the end. Even before that, large inputs are impractical. Arena accepts unsigned 32-bit n.",
      "steps": [
        "Initialize xorr to zero.",
        "Loop i from 1 through n.",
        "XOR i into accumulator at each step.",
        "Return final result."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Four-case prefix XOR cycle",
      "sourceName": "optimal",
      "start": 16,
      "end": 22,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "XOR prefix repeats a pattern based on n modulo four: n,1,n+1,0.",
      "timeWhy": "A fixed number of remainder tests and one optional addition; no dependence on n for fixed word width.",
      "spaceWhy": "One input value and scalar result.",
      "note": "For nonnegative signed n the n+1 branch cannot overflow (INT_MAX has remainder three). High unsigned values do not fit source signed int; use uint32_t reference for full domain.",
      "steps": [
        "Compute n mod 4.",
        "Return n for remainder zero or 1 for remainder one.",
        "Return n+1 for remainder two.",
        "Return zero for remainder three."
      ]
    }
  ],
  "bit2-xor-range": [
    {
      "id": "source-findrangexor",
      "name": "Two prefix XORs",
      "sourceName": "findRangeXOR",
      "start": 15,
      "end": 17,
      "time": "O(1)",
      "space": "O(1)",
      "idea": "XOR prefix through R with prefix through L−1; the common prefix cancels.",
      "timeWhy": "Two calls to the constant-time four-case helper, followed by one XOR.",
      "spaceWhy": "Only fixed-width scalar inputs and temporaries.",
      "note": "Original helper has no F(−1)=0 base case. For L=0,R=3 it returns signed −1 rather than 0 because optimal(−1) returns −1. Upper unsigned endpoints also do not fit int. Reference guards L=0.",
      "steps": [
        "Compute prefix XOR F(L−1), with F(n) from four residue cases.",
        "Compute prefix XOR F(R).",
        "XOR the two values to cancel all terms less than L.",
        "Return the inclusive range XOR."
      ],
      "helpers": [
        {
          "name": "optimal",
          "start": 5,
          "end": 11
        }
      ]
    }
  ],
  "bit2-divide-integers": [
    {
      "id": "source-bruteforce",
      "name": "Repeated subtraction",
      "sourceName": "bruteForce",
      "start": 17,
      "end": 43,
      "time": "O(|q|+1), q truncated quotient",
      "space": "O(1)",
      "idea": "Subtract positive divisor magnitude until the remaining dividend is smaller, counting successful subtractions.",
      "timeWhy": "There is one subtraction for each unit in the quotient magnitude. Fast only for small quotients, impractical near 2³¹.",
      "spaceWhy": "Widened magnitudes and quotient are fixed-width scalars.",
      "note": "Requires nonzero divisor; divisor zero would stop making progress (except equal zero shortcut). INT_MIN/−1 requires billions of iterations before clamping, so not an efficient general solution.",
      "steps": [
        "Handle equal operands directly; determine result sign from input signs.",
        "Convert both magnitudes to long long before abs.",
        "Repeatedly subtract divisor magnitude and increment quotient.",
        "Restore sign and clamp to signed 32-bit bounds."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Greedy largest shifted multiple",
      "sourceName": "optimal",
      "start": 51,
      "end": 104,
      "time": "O(log²(|q|+1)+1) worst case",
      "space": "O(1)",
      "idea": "Repeatedly find the largest divisor multiple which is a power-of-two shift and subtract it from remaining dividend magnitude.",
      "timeWhy": "There are at most O(log(|q|+1)) quotient bits selected. Each outer iteration searches shifts from zero again, costing O(log(|q|+1)); dense quotients reach the quadratic logarithmic bound.",
      "spaceWhy": "Constant scalar state: magnitudes, shift, quotient and sign.",
      "note": "The actual subtraction uses m * (1LL<<cnt), violating the no-multiplication rule despite computing shift above. Widening keeps shifts and products in range for nonzero signed 32-bit divisor. Reference avoids multiplication and scans quotient bits once, O(32).",
      "steps": [
        "Handle equality and compute widened absolute magnitudes.",
        "While remainder≥divisor, start shift at zero and increase until next shifted multiple is too large.",
        "Add 1LL<<shift to quotient; subtract the selected multiple.",
        "Restore sign and clamp result."
      ]
    }
  ],
  "bit2-alternating-binary": [
    {
      "id": "source-bruteforce",
      "name": "Integer encoding + XOR popcount",
      "sourceName": "bruteForce",
      "start": 17,
      "end": 42,
      "time": "O(n) on valid bounded lengths",
      "space": "O(n) by-value input copy; O(1) scalar state",
      "idea": "Encode input and both alternating patterns as fixed-width integers and count differing bit positions.",
      "timeWhy": "Conversion and pattern construction each scan n characters; the two fixed-width popcounts are bounded constant work.",
      "spaceWhy": "By-value input string copies n characters; apart from it, only long long encoded words, mask and counters.",
      "note": "Width-limited: original comments restrict n≤60. At n=63 the signed mask expression can overflow; at n≥64 shift count is invalid, and long input conversion can overflow earlier. Arena permits 1000 characters. Reference compares digits without packing them.",
      "steps": [
        "Convert binary string to integer by repeated doubling and adding digit.",
        "Construct 0101... in a loop using left shift and OR.",
        "Complement within the n-bit mask to construct 1010....",
        "XOR each candidate against encoded input and return the smaller popcount."
      ]
    },
    {
      "id": "source-optimal1",
      "name": "Pattern comparison — two mismatch counters",
      "sourceName": "optimal1",
      "start": 51,
      "end": 68,
      "time": "O(n)",
      "space": "O(n) by-value input copy; O(1) working state",
      "idea": "Compare each digit against both possible alternating patterns, selecting the smaller number of mismatches.",
      "timeWhy": "One pass of n characters; two constant comparisons per index.",
      "spaceWhy": "Two mismatch counters and scalar loop values; signature copies the input string.",
      "note": "Only binary characters are valid. Reference counts one pattern and derives the complementary mismatch count as n−count; same linear algorithm and constant working storage without needing two counts.",
      "steps": [
        "Initialize mismatch counters for 0101 and 1010.",
        "For each index derive both expected characters from parity.",
        "Increment the appropriate counter for every mismatch.",
        "Return the smaller counter; empty input gives zero."
      ]
    },
    {
      "id": "source-optimal2",
      "name": "XOR comparison — parity bits",
      "sourceName": "optimal2",
      "start": 77,
      "end": 94,
      "time": "O(n)",
      "space": "O(n) by-value input copy; O(1) working state",
      "idea": "For a binary digit and expected bit, XOR returns exactly one if they differ.",
      "timeWhy": "One traversal with constant per-character subtraction, parity and bitwise work.",
      "spaceWhy": "Two counters and a few scalar bits; input string passed by value.",
      "note": "No integer-width dependency because only one digit is processed at a time. Binary-only input required; works for empty and 1000-character strings.",
      "steps": [
        "Convert each character to bit with c−'0'.",
        "Generate expected bits i%2 and 1−i%2.",
        "Add each XOR result into its mismatch counter.",
        "Return min of the counters."
      ]
    }
  ],
  "bit2-unique-binary": [
    {
      "id": "source-bruteforce",
      "name": "Enumeration — string hash set",
      "sourceName": "bruteForce",
      "start": 20,
      "end": 44,
      "time": "O(n²) expected; O(n³) worst case",
      "space": "O(n²) copied string keys + O(n) output",
      "idea": "Store all input rows in a hash set, then enumerate binary words in integer order until a missing one is found.",
      "timeWhy": "With n rows there can be at most n present distinct candidates before a missing one, so at most n+1 candidates (not 2ⁿ on valid supported width). Each construction/hash is O(n). With collisions up to n string comparisons per operation of O(n) each, worst O(n³), including set construction.",
      "spaceWhy": "Up to n strings of length n are copied into unordered_set, plus nodes/buckets, temporary candidate and output.",
      "note": "Signed mask loop is width-limited (n=31 can yield negative bound; n≥32 invalid shift). Valid rows may duplicate, which only reduces candidate count. Returns the first missing word, not necessarily the required diagonal-complement string; for rows 01,10 it returns 00 rather than 11.",
      "steps": [
        "Construct unordered_set<string> from input rows.",
        "Enumerate candidate integers 0 to (1<<n)−1.",
        "Build each n-digit string from bit masks, most significant first.",
        "Return the first candidate absent from the set."
      ]
    },
    {
      "id": "source-bitmaskmethod",
      "name": "Integer hash set + fixed bitset",
      "sourceName": "bitmaskMethod",
      "start": 54,
      "end": 74,
      "time": "O(n²) expected; O(n²) worst hash work",
      "space": "O(n) hash entries + O(n) output",
      "idea": "Convert each row to an integer key, then choose the smallest absent integer and format it as an n-bit string.",
      "timeWhy": "Parsing n length-n binary strings costs O(n²); at most n+1 candidate checks are necessary. Hash collisions can add O(n²) integer-key comparisons. Final fixed-width output conversion is bounded.",
      "spaceWhy": "Hash table contains at most n integers, not an array of all 2ⁿ possible answers; result includes n characters.",
      "note": "Only supports n≤16 due to bitset<16>. For n>16 the substring offset is negative and converted to an out-of-range size; long rows can also overflow stoi or shifting. Arena allows n≤100 and requires exact diagonal output, not arbitrary missing string.",
      "steps": [
        "Parse each row in base 2 with stoi and insert in seen.",
        "Test increasing candidates up to the bitmask limit.",
        "Convert first absent candidate using bitset<16>.to_string().",
        "Return the last n characters with substr(16−n)."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — Cantor diagonal complement",
      "sourceName": "optimal",
      "start": 85,
      "end": 107,
      "time": "O(n) construction after O(n²) input read",
      "space": "O(n) output; O(1) auxiliary excluding input",
      "idea": "Construct a word guaranteed to differ from each row at its corresponding diagonal bit.",
      "timeWhy": "Only n diagonal characters are accessed once input is available; reading n strings of length n costs O(n²) separately.",
      "spaceWhy": "The result holds n bits; only one loop index and temporary character are required beyond input and output. Source driver materializes the rows.",
      "note": "Requires n rows each of length n containing only binary digits; duplicates do not matter. Matches the deterministic diagonal rule exactly. Arena can also process rows as they are read.",
      "steps": [
        "Start with empty answer.",
        "For each i inspect nums[i][i].",
        "Append the opposite bit (1 for 0, otherwise 0).",
        "Return the word; for every row i its bit i differs, so it cannot equal that row."
      ],
      "editorialIndex": 0
    }
  ],
  "window-longest-at-most-sum": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — enumerate intervals",
      "sourceName": "bruteForce",
      "start": 7,
      "end": 26,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Expand every possible starting position and accumulate its sum.",
      "timeWhy": "The inner loop runs n−i times for start i; total n(n+1)/2 extensions, each constant work.",
      "spaceWhy": "One running sum, maximum length and loop indices. The vector is passed by reference.",
      "note": "Source uses int for the running sum and budget. Valid sums and K can exceed INT_MAX (e.g. three values of 1,000,000,000); signed overflow is undefined. Use the independent 64-bit reference for the full practice constraints.",
      "steps": [
        "Set maxLen=0.",
        "For each i reset sum to zero.",
        "Extend j, adding arr[j]; if sum≤K update the maximum.",
        "Return maxLen after all intervals."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — shrink to valid sum",
      "sourceName": "optimal",
      "start": 29,
      "end": 53,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Maintain the longest feasible suffix ending at each right boundary. Nonnegative elements make removing a prefix safe.",
      "timeWhy": "Each element enters once and leaves at most once, so the nested while loops perform at most 2n boundary moves.",
      "spaceWhy": "Only two pointers, sum and best length; no auxiliary container.",
      "note": "Source uses int for the running sum and budget. Valid sums and K can exceed INT_MAX (e.g. three values of 1,000,000,000); signed overflow is undefined. Use the independent 64-bit reference for the full practice constraints. Requires nonnegative values and nonnegative K; with negatives, removing elements is not monotone.",
      "steps": [
        "Initialize both pointers and sum to zero.",
        "Add the next right value.",
        "While sum>K, subtract the left value and advance left.",
        "Record the valid length, advance right and repeat."
      ]
    }
  ],
  "window-card-points": [
    {
      "id": "source-optimal",
      "name": "Optimal — exchange one end card",
      "sourceName": "optimal",
      "start": 11,
      "end": 39,
      "time": "O(K+1) after input; O(n+K+1) including input",
      "space": "O(1)",
      "idea": "Try all K+1 ways of taking exactly K cards by swapping one chosen prefix card for a suffix card.",
      "timeWhy": "Initialize the first K cards in K additions, then perform K constant-time exchanges. Reading the array separately costs O(n).",
      "spaceWhy": "Only left/right indices, partial sums and best total.",
      "note": "Handles K=0 and all-negative scores, assuming 0≤K≤n. Original int partial sums and combined score can overflow for allowed ±10⁹ values; reference uses long long.",
      "steps": [
        "Sum the first K cards and initialize the best to this sum (even when negative).",
        "Remove the last chosen prefix card.",
        "Add the next suffix card and update the best total.",
        "Repeat until all K cards are taken from the right."
      ]
    }
  ],
  "window-unique-substring": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — stop at first repeat",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 23,
      "time": "O(n × min(n,95)) for printable ASCII",
      "space": "O(n) by-value input copy; O(1) working state",
      "idea": "For each starting character, extend until a repeated character appears.",
      "timeWhy": "Initializing 255 counters per start is constant for the fixed alphabet. Each start attempts at most 96 characters, giving O(n × min(n,95)) as n grows (and O(n²) in an unrestricted alphabet).",
      "spaceWhy": "255 counters have constant size; passing str by value makes an additional O(n) copy.",
      "note": "Printable ASCII (including spaces) is safe for these character indices; arbitrary signed-char/non-ASCII bytes are not supported. getline in main handles empty strings and spaces.",
      "steps": [
        "Reset seen counters for each starting index.",
        "Advance right until the next character is already present.",
        "Record each distinct substring length.",
        "Mark the newest character and retain the largest length."
      ],
      "editorialIndex": 0
    },
    {
      "id": "source-optimal",
      "name": "Optimal — jump to last occurrence",
      "sourceName": "optimal",
      "start": 26,
      "end": 50,
      "time": "O(n)",
      "space": "O(n) by-value input copy; O(1) working state",
      "idea": "Store each character’s last index. Jump left only when that occurrence lies inside the current substring.",
      "timeWhy": "Every right index is processed once; moving left is a direct assignment rather than rescanning. Initializing 255 entries is constant.",
      "spaceWhy": "Fixed 255-entry index array plus scalar positions; by-value str copies the input.",
      "note": "Valid for printable ASCII only; empty input gives zero.",
      "steps": [
        "Initialize last occurrences to −1.",
        "If the right character was seen at or after left, move left to its previous index+1.",
        "Update maximum length and last occurrence.",
        "Advance right; never move left backward (e.g. abba)."
      ],
      "editorialIndex": 1
    }
  ],
  "window-max-ones": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — count zeros",
      "sourceName": "bruteForce",
      "start": 10,
      "end": 29,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Count zeros while enumerating every interval; any interval with at most K zeros can be made all ones.",
      "timeWhy": "The two loops visit n(n+1)/2 intervals, even when an interval has already exceeded K.",
      "spaceWhy": "One zero counter and best length with scalar indices.",
      "note": "Input must be binary and 0≤K≤n. Full enumeration is for comparison, not maximum-sized inputs.",
      "steps": [
        "For each start reset zeroes.",
        "Extend the interval and count zero values.",
        "When zeroes≤K update maxLen.",
        "Return the largest feasible interval."
      ],
      "editorialIndex": 0
    },
    {
      "id": "source-optimal",
      "name": "Optimal — zero-budget window",
      "sourceName": "optimal",
      "start": 32,
      "end": 55,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Keep a valid window with no more than K zeros.",
      "timeWhy": "One right move per element and at most n left moves over the entire run.",
      "spaceWhy": "Two pointers, a zero counter and best length; the input vector is not copied.",
      "note": "K=0 correctly gives the longest existing run of ones; empty input returns zero.",
      "steps": [
        "Expand right and increment zeroes if the new element is zero.",
        "While zeroes>K, remove the left value, decreasing the counter if needed.",
        "Update the best length after restoring validity.",
        "Advance right and repeat."
      ],
      "editorialIndex": 1
    }
  ],
  "window-two-fruit-types": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — set of fruit types",
      "sourceName": "bruteForce",
      "start": 20,
      "end": 42,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Try each starting tree until the third distinct fruit type appears.",
      "timeWhy": "Worst case all fruit has one type, so every suffix is examined. The set contains at most three integer keys, bounding every operation by a constant even with collisions.",
      "spaceWhy": "At most three keys plus scalar positions, regardless of n.",
      "note": "Negative fruit labels work. Does not copy or mutate the vector.",
      "steps": [
        "Start with an empty unordered_set at each tree.",
        "Include successive types.",
        "Update length while set size is at most two.",
        "Stop at the first third type and try the next start."
      ],
      "editorialIndex": 0
    },
    {
      "id": "source-optimal",
      "name": "Optimal — two-key frequency window",
      "sourceName": "optimal",
      "start": 46,
      "end": 77,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Maintain exact frequencies of the active fruit types; erase a key when its count reaches zero.",
      "timeWhy": "Each boundary advances at most n times, and the map never exceeds three keys; hashing/collision work is constant for fixed-width integer keys.",
      "spaceWhy": "At most two live keys after shrinking and three transiently, plus scalar state.",
      "note": "Erasing zero-count keys is essential. Works for empty input, repeated values and negative labels.",
      "steps": [
        "Add the right fruit to the frequency map.",
        "While the map has more than two keys, decrement the left fruit and erase zero counts.",
        "Advance left after every removal.",
        "Update the maximum and move right."
      ],
      "editorialIndex": 1
    }
  ],
  "window-k-distinct-substring": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — distinct-letter set",
      "sourceName": "bruteForce",
      "start": 12,
      "end": 36,
      "time": "O(n²)",
      "space": "O(n) by-value input copy; O(min(52,K+1)) working keys",
      "idea": "Try every start until an additional letter would exceed K distinct characters.",
      "timeWhy": "An all-identical string can require n(n+1)/2 insertions. At most 52 distinct letters can be stored, so hash work is bounded for this alphabet.",
      "spaceWhy": "At most min(52,K+1) keys; the string copy separately occupies O(n).",
      "note": "K=0 returns zero at function level. Original main reads a token, not a complete line: empty input followed by K is not correctly parsed; use Arena for that contract.",
      "steps": [
        "Create a fresh set for each start.",
        "Insert letters as right advances.",
        "Update maxLen while distinct count≤K.",
        "Break as soon as count>K."
      ],
      "editorialIndex": 0
    },
    {
      "id": "source-optimal",
      "name": "Optimal — frequency-map window",
      "sourceName": "optimal",
      "start": 40,
      "end": 74,
      "time": "O(n)",
      "space": "O(n) by-value input copy; O(min(52,K+1)) working keys",
      "idea": "Remove characters until at most K active distinct letters remain.",
      "timeWhy": "Right and left each move at most n times. Fixed alphabet bounds hash collision work by 52 key comparisons per operation.",
      "spaceWhy": "At most K+1 distinct keys transiently, capped by 52 letters; input string is passed by value.",
      "note": "Case-sensitive letters; K=0 removes every entering character. Original main cannot parse an empty first line with token extraction.",
      "steps": [
        "Increment the entering letter count.",
        "While map size>K, decrement the leaving letter and erase zero counts.",
        "Record the largest valid window.",
        "Advance right until the end."
      ],
      "editorialIndex": 1
    }
  ],
  "window-character-replacement": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — exact replacement cost",
      "sourceName": "bruteForce",
      "start": 17,
      "end": 47,
      "time": "O(n²)",
      "space": "O(n) by-value input copy; O(1) working state",
      "idea": "For each start track the largest letter frequency; making all letters equal needs length minus that frequency replacements.",
      "timeWhy": "Every extension updates one counter and the running maximum in O(1). Worst case scans all n(n+1)/2 intervals. The cost never decreases as right extends, so exceeding K allows an early break.",
      "spaceWhy": "26 counters and scalar state beyond the O(n) by-value copy.",
      "note": "Uppercase A–Z only. The pinned full file also contains an uncommented text line “Binary Subarrays With Sum” in main, so the driver fails to compile as written. The selected function is intact.",
      "steps": [
        "Reset 26 counters and maxFreq for each start.",
        "Increment the entering letter and update maxFreq.",
        "Compute window length−maxFreq.",
        "Record feasible lengths; stop when cost>K."
      ],
      "editorialIndex": 0
    },
    {
      "id": "source-optimal",
      "name": "Optimal — historical maximum frequency",
      "sourceName": "optimal",
      "start": 51,
      "end": 82,
      "time": "O(n)",
      "space": "O(n) by-value input copy; O(1) working state",
      "idea": "Use a nondecreasing historical maximum frequency to track the largest achievable length, without rescanning the alphabet on removals.",
      "timeWhy": "Each boundary advances at most n times. Constant work maintains a frequency and the historical max for each entering character.",
      "spaceWhy": "26 counters, pointers and two scalar maxima; the by-value input copy is O(n).",
      "note": "The historical max can exceed the true maximum in the current window (e.g. AABABBA, K=1). It is safe for the maximum length only: a stale max cannot create a new larger length until a new frequency record justifies growth. Do not use it to assert every retained window is valid. The separate reference recomputes the true max; original main has an uncommented text line and does not compile unchanged.",
      "steps": [
        "Increment the entering uppercase letter count.",
        "Increase maxFreq if this letter establishes a new record.",
        "Shrink while length−maxFreq>K without lowering maxFreq.",
        "Record the largest length reached and advance right."
      ]
    }
  ],
  "window-binary-sum": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — difference of at-most counts",
      "sourceName": "bruteForce",
      "start": 39,
      "end": 42,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Compute atMost(goal)−atMost(goal−1) so only exact-sum intervals remain.",
      "timeWhy": "Each helper call can visit n(n+1)/2 intervals, e.g. all zeros. Two passes do not change the quadratic order.",
      "spaceWhy": "The helper maintains a scalar sum, count and indices; no table is allocated.",
      "note": "The int counter can overflow: 100,000 qualifying elements can yield 5,000,050,000 nonempty subarrays. Use the 64-bit practice reference for large inputs. A negative budget yields zero because no nonnegative sum qualifies.",
      "steps": [
        "For each start extend right while the sum≤budget, counting each valid interval.",
        "Break when the binary sum exceeds budget, since it cannot decrease.",
        "Repeat for budgets goal and goal−1.",
        "Subtract the two counts."
      ],
      "helpers": [
        {
          "name": "helperBruteForce",
          "start": 14,
          "end": 36
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — at-most subtraction with suffix counts",
      "sourceName": "optimal",
      "start": 78,
      "end": 81,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "For each right boundary every suffix starting between left and right is valid once sum≤budget.",
      "timeWhy": "Two at-most passes; each performs at most n right and n left movements.",
      "spaceWhy": "The helper uses a sum, count and two indices; no copied input array.",
      "note": "The int counter can overflow: 100,000 qualifying elements can yield 5,000,050,000 nonempty subarrays. Use the 64-bit practice reference for large inputs. The negative-budget guard is essential for goal=0; nonnegative binary values make shrinking monotone.",
      "steps": [
        "Return zero for negative budget.",
        "Expand right and shrink until sum≤budget.",
        "Add right−left+1 valid suffixes.",
        "Return atMost(goal)−atMost(goal−1)."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 48,
          "end": 75
        }
      ]
    }
  ],
  "window-nice-subarrays": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — difference of odd budgets",
      "sourceName": "bruteForce",
      "start": 41,
      "end": 45,
      "time": "O(n²)",
      "space": "O(1)",
      "idea": "Count subarrays with at most K odds and subtract those with at most K−1.",
      "timeWhy": "Two helper calls each scan up to n(n+1)/2 intervals, including an all-even array.",
      "spaceWhy": "Only scalar counters and loop indices.",
      "note": "The int counter can overflow: 100,000 qualifying elements can yield 5,000,050,000 nonempty subarrays. Use the 64-bit practice reference for large inputs. Unlike the original optimal helper, the !=0 parity check also correctly handles negative odd integers.",
      "steps": [
        "For each start reset oddCount.",
        "Extend and increment oddCount whenever arr[j]%2!=0.",
        "Count intervals until oddCount exceeds the budget.",
        "Subtract the helper answers for K and K−1."
      ],
      "helpers": [
        {
          "name": "helperBruteForce",
          "start": 14,
          "end": 38
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — parity-window subtraction (signed-input caveat)",
      "sourceName": "optimal",
      "start": 81,
      "end": 85,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Intended method: convert odd values into one event and count valid suffixes for each at-most budget.",
      "timeWhy": "For nonnegative parity events, each pointer passes over at most n elements in each of two calls.",
      "spaceWhy": "Two pointers, sum and integer counter; vector is passed by reference.",
      "note": "Incorrect for negative odd integers: C++ −3%2 is −1, not 1. For [-3,2,-1], K=1 the function returns 0 rather than 4. Replace parity events with (value%2!=0) and use long long counters in the practice reference. The int counter can overflow: 100,000 qualifying elements can yield 5,000,050,000 nonempty subarrays. Use the 64-bit practice reference for large inputs.",
      "steps": [
        "Return zero for negative budget.",
        "Add nums[r]%2 to the running parity sum.",
        "Shrink while sum>K and count all valid suffixes.",
        "Subtract atMost(K−1) from atMost(K)."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 51,
          "end": 78
        }
      ]
    }
  ],
  "window-all-three-characters": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — track all three frequencies",
      "sourceName": "bruteForce",
      "start": 17,
      "end": 38,
      "time": "O(n²)",
      "space": "O(n) by-value input copy; O(1) working state",
      "idea": "Count each interval that contains at least one a, b and c.",
      "timeWhy": "All n(n+1)/2 nonempty intervals are examined; testing three counts costs constant time.",
      "spaceWhy": "Three counters and scalar state; plus the by-value string copy.",
      "note": "Assumes only a,b,c. On repeated abc of length 100,000 the answer is 4,999,850,001; source int overflows. The reference uses long long.",
      "steps": [
        "For each start reset three counters.",
        "Extend right and count the arriving letter.",
        "If all three counts are positive, increment the answer.",
        "Continue through every ending position."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — count all right extensions",
      "sourceName": "optimal",
      "start": 44,
      "end": 72,
      "time": "O(n)",
      "space": "O(n) by-value input copy; O(1) working state",
      "idea": "Once a window contains a,b,c, every extension ending at or after right still qualifies. Count them together for that left boundary.",
      "timeWhy": "Both pointers move only forward. Each left position is counted at most once, each right position enters once.",
      "spaceWhy": "Three frequency counters plus scalar state; signature copies the string.",
      "note": "Different from the authored last-occurrence approach, which counts valid starts for each end. Assumes only a,b,c. The int answer overflows for large inputs, e.g. repeated abc of length 100,000.",
      "steps": [
        "Add the next character to its count.",
        "While all three counts are positive, add n−right valid extensions.",
        "Remove the left character and advance left to count the next start.",
        "Advance right after validity is lost."
      ]
    }
  ],
  "window-exact-k-distinct": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — distinct-frequency enumeration",
      "sourceName": "bruteForce",
      "start": 14,
      "end": 37,
      "time": "O(n²) expected; O(n² × d) worst hash work, d=min(n,K+1)",
      "space": "O(d) working map",
      "idea": "Count exactly-K windows while extending each start, and stop as soon as the distinct count exceeds K.",
      "timeWhy": "There are at most n(n+1)/2 extensions. Hash operations are expected constant but can scan up to d colliding entries.",
      "spaceWhy": "The map holds at most K+1 distinct keys, limited by n. No input copy is made.",
      "note": "The int counter can overflow: 100,000 qualifying elements can yield 5,000,050,000 nonempty subarrays. Use the 64-bit practice reference for large inputs. K=0 produces zero nonempty intervals.",
      "steps": [
        "For each start create a fresh frequency map.",
        "Extend right and increment the entering value.",
        "Count if map size equals K.",
        "Break when distinct count exceeds K, then move to the next start."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — difference of distinct budgets",
      "sourceName": "optimal",
      "start": 80,
      "end": 83,
      "time": "O(n) expected; O(n × d) worst hash work, d=min(n,K+1)",
      "space": "O(d) working map",
      "idea": "Count windows with at most K distinct values, then subtract those with at most K−1.",
      "timeWhy": "Two passes advance each pointer at most n times. Hash operations are expected O(1), but colliding keys can cost up to d comparisons each.",
      "spaceWhy": "At most min(n,K+1) active keys in either helper, including transient overshoot; helpers run sequentially.",
      "note": "The int counter can overflow: 100,000 qualifying elements can yield 5,000,050,000 nonempty subarrays. Use the 64-bit practice reference for large inputs. Negative integer keys are valid; erasing zero counts keeps distinct count correct.",
      "steps": [
        "Guard negative budgets by returning zero.",
        "Increment the entering value; erase zero counts during shrinking.",
        "Add right−left+1 suffixes after distinct count≤budget.",
        "Subtract the two independently computed at-most counts."
      ],
      "helpers": [
        {
          "name": "helper",
          "start": 43,
          "end": 77
        }
      ]
    }
  ],
  "window-minimum-substring": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — rebuild target demand per start",
      "sourceName": "bruteForce",
      "start": 18,
      "end": 62,
      "time": "O(n(m+n)+m+1)",
      "space": "O(n+m) by-value copies; O(1) working table; O(L) output",
      "idea": "For each starting index, reconstruct target frequencies and find the first end that covers every required copy.",
      "timeWhy": "Each of n starts rebuilds the demand in O(m+256) before scanning up to n characters. Copying strings and constructing a returned substring add O(n+m+L).",
      "spaceWhy": "Both strings are copied by value; the 256-entry demand table is constant. Returned substring of length L is separate output.",
      "note": "Source comment O(n²) omits rebuilding all m target characters per start. Requires nonempty t and ASCII letters. Returns empty string on no match; Arena emits NONE. Original token-read driver cannot parse an empty s.",
      "steps": [
        "For each start rebuild the demand of t.",
        "Extend right, decrementing demand and counting newly satisfied copies only when demand was positive.",
        "When m copies are covered, update the minimum only for a strictly shorter interval.",
        "Break for this start and finally return the best substring or empty string."
      ]
    },
    {
      "id": "source-optimal",
      "name": "Optimal — demand-count shrinking",
      "sourceName": "optimal",
      "start": 68,
      "end": 115,
      "time": "O(n+m+1)",
      "space": "O(n+m) by-value copies; O(1) working table; O(L) output",
      "idea": "Track remaining required copies (negative entries represent surplus), then repeatedly shrink a fully covering window.",
      "timeWhy": "Build target counts in m steps, advance each boundary at most n times, and copy the returned substring of length L≤n.",
      "spaceWhy": "256 counters and scalar state beyond string copies and the returned substring.",
      "note": "Requires nonempty t; an empty target would make the shrink loop unsafe. Strict improvements preserve earliest-start tie breaking. Returns empty string for no match, whereas Arena emits NONE; main token extraction cannot parse empty s.",
      "steps": [
        "Initialize target demands and matched-copy count.",
        "On expansion increment matched count only for still-needed copies, then decrement demand.",
        "While all m copies are matched, record a strictly shorter window and restore the leaving demand.",
        "If removal makes demand positive, decrement matched count; repeat."
      ]
    }
  ],
  "window-minimum-subsequence": [
    {
      "id": "source-optimal",
      "name": "Forward match and backward contraction",
      "sourceName": "optimal",
      "start": 18,
      "end": 58,
      "time": "O(nm) worst case for nonempty target",
      "space": "O(n+m) by-value copies; O(1) working state; O(L) output",
      "idea": "Greedily match t in order going forward, then walk backward to find the latest possible start for that end. Restart immediately after this contracted start.",
      "timeWhy": "Repeated scans can revisit source positions. Successive contracted starts and greedy match ends strictly increase; for windows crossing a given position, successive forward matches must have matched fewer target characters there (otherwise the earlier backward contraction could have started later). Thus each position participates in O(m) successful scans, plus one final failed scan. Matching and backward contraction cost O(nm).",
      "spaceWhy": "Only indices, best start and length beyond copies of s and t and the returned substring of length L. No DP table is needed.",
      "note": "Subsequence requires ordered matches but allows gaps; not the same as substring frequency coverage. Nonempty t required. Earliest-start ties are kept; no match returns empty string instead of NONE. Original token driver cannot parse an empty s. The independent authored DP approach uses O(m) working memory and avoids repeated scanning.",
      "steps": [
        "Scan forward, advancing target index only when the next required character matches.",
        "Once the entire target matches, remember the ending index and scan backward through t.",
        "Recover the latest feasible start and record a strictly shorter window.",
        "Reset target index, resume one position after that start, and return the best substring."
      ]
    }
  ],
  "heap-binary-heap-initialization": [
    {
      "id": "source-binaryheap",
      "name": "Fixed-capacity heap — raw backing array",
      "sourceName": "BinaryHeap",
      "start": 4,
      "end": 20,
      "time": "O(1) metadata; allocation implementation-dependent",
      "space": "O(C) allocated storage",
      "idea": "Represent a complete binary tree in a contiguous array, separating allocated capacity from initialized element count.",
      "timeWhy": "Constructor assigns capacity and size, then calls new int[C]. Fundamental int entries are default-initialized, leaving their values indeterminate; there is no explicit C-element initialization loop. Allocator cost is implementation-dependent.",
      "spaceWhy": "One allocated block with C integer slots, plus two integer fields and a raw pointer.",
      "note": "Original class has no destructor; the allocation leaks when an object is destroyed. Default copies alias the same raw array. Its fixed main constructs capacity 5 without reading input or printing capacity/size. The RAII practice reference owns storage with a vector and implements the input/output contract.",
      "steps": [
        "Store capacity C.",
        "Initialize logical size to zero.",
        "Allocate an int array of C slots.",
        "Only indices below logical size contain live initialized heap elements."
      ],
      "sourceKind": "structure",
      "memberOperations": []
    }
  ],
  "heap-min-heap-insert": [
    {
      "id": "source-binaryheap",
      "name": "Fixed-capacity min-heap — bubble up",
      "sourceName": "BinaryHeap",
      "start": 4,
      "end": 69,
      "time": "Insert O(log(m+1)) worst case (no allocation during insertion); full rejection O(1); print O(m)",
      "space": "O(C) allocated storage; O(1) insertion working state",
      "idea": "Append at the next free leaf, then repair only the ancestor path until min-heap order is restored.",
      "timeWhy": "For m live entries the height is at most floor(log₂ m); one swap moves the new element one level up. Parent/left/right index arithmetic is O(1), a full check O(1), and printing visits m entries. Across n attempts with m=min(n,C) accepted, work is O(n+m log(C+1)). Constructor metadata is constant, allocation implementation-dependent.",
      "spaceWhy": "A capacity-C raw int array is allocated once; insertion only needs a scalar index. Input and printed output are separate from backing storage.",
      "note": "The original class lacks a destructor; raw array ownership is not safe under default copying. Full insertion prints “Overflow” with a newline, rather than the Arena token OVERFLOW; an empty printHeap emits no EMPTY marker; the demo main is hard-coded. Parent index is only meaningful for non-root nodes; left/right formulas require checking child index against size before access. The practice reference uses owned storage.",
      "steps": [
        "Check size==capacity and reject without changing the heap.",
        "Write x at arr[size] and increment size.",
        "While index is not root and parent value is strictly greater, swap with the parent and move up.",
        "Print indices 0..size−1 in level order; equal values are not swapped."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "parent",
          "start": 23,
          "end": 25
        },
        {
          "name": "left",
          "start": 29,
          "end": 31
        },
        {
          "name": "right",
          "start": 35,
          "end": 37
        },
        {
          "name": "insert",
          "start": 41,
          "end": 60
        },
        {
          "name": "printHeap",
          "start": 62,
          "end": 68
        }
      ]
    }
  ],
  "heap-kth-largest": [
    {
      "id": "source-findkthlargestminheap",
      "name": "Optimal — bounded min-heap",
      "sourceName": "findKthLargestMinHeap",
      "start": 35,
      "end": 50,
      "time": "O(n log(K+1))",
      "space": "O(K+1) transient heap; O(K) retained",
      "idea": "Keep the K largest values seen so far, with the smallest of that retained set at the root.",
      "timeWhy": "Each of n values is pushed; after at most one pop the heap size is K or less. Each heap operation costs O(log(K+1)) with constant setup.",
      "spaceWhy": "The queue reaches K+1 entries just before pruning, then retains K; reference input is not copied.",
      "note": "Requires 1≤K≤n. Counts duplicates by rank, not distinct value. Original main prints explanatory labels rather than accepting the Arena input.",
      "steps": [
        "Create a min-heap using greater<int>.",
        "Push each value, including duplicates.",
        "If size exceeds K, pop its minimum.",
        "After all values return the heap root (K-th largest)."
      ],
      "editorialIndex": 1
    },
    {
      "id": "source-findkthlargestmaxheap",
      "name": "Full max-heap — remove larger ranks",
      "sourceName": "findKthLargestMaxHeap",
      "start": 56,
      "end": 73,
      "time": "O(n log(n+1) + K log(n+1))",
      "space": "O(n) heap",
      "idea": "Build a heap of all values and discard the first K−1 descending ranks.",
      "timeWhy": "Unlike linear bulk heapify, this implementation pushes every value separately at O(log(n+1)) worst-case cost; then K−1 pops each take O(log(n+1)).",
      "spaceWhy": "All n input values are stored in a separate heap; input vector is passed by reference.",
      "note": "Requires 1≤K≤n. Uses O(n) heap memory even when K is small; equal values stay as separate entries.",
      "steps": [
        "Push every value into the max-heap.",
        "Set remaining removals to K−1.",
        "Pop the maximum until that many ranks are removed.",
        "Return the next maximum."
      ]
    },
    {
      "id": "source-findkthlargestsorting",
      "name": "Sorting — directly index rank",
      "sourceName": "findKthLargestSorting",
      "start": 79,
      "end": 87,
      "time": "O(n log(n+1))",
      "space": "O(n) by-value vector copy; typically O(log(n+1)) sorting stack",
      "idea": "Sort numbers in ascending order so index n−K represents the desired descending rank.",
      "timeWhy": "Copying n entries costs O(n), std::sort has O(n log n) comparison complexity, and indexing costs O(1).",
      "spaceWhy": "Source explicitly passes nums by value, so it allocates an n-element copy, in addition to the sort implementation’s recursion stack.",
      "note": "Requires 1≤K≤n. The original source comment about O(1) or O(log n) space omits the full copied vector; do not claim in-place storage for this signature.",
      "steps": [
        "Copy the input vector via the by-value parameter.",
        "Sort in nondecreasing order.",
        "Compute zero-based index n−K.",
        "Return that element; the caller’s input is unchanged."
      ],
      "editorialIndex": 0
    }
  ],
  "heap-kth-smallest": [
    {
      "id": "source-kthsmallestminheap",
      "name": "Full min-heap — remove smaller ranks",
      "sourceName": "kthSmallestMinHeap",
      "start": 38,
      "end": 54,
      "time": "O(n log(n+1) + K log(n+1))",
      "space": "O(n) heap",
      "idea": "Store all values in a min-heap and pop the first K−1 ranks.",
      "timeWhy": "Every value is inserted separately; n heap pushes plus K−1 pops, each at most logarithmic in heap size.",
      "spaceWhy": "The heap holds n entries initially, without copying the input vector itself.",
      "note": "Requires 1≤K≤n; starting with K=0 makes the decrement loop invalid and can access an empty heap. Counts duplicates correctly.",
      "steps": [
        "Insert all numbers into the min-heap.",
        "Decrement K in a loop and pop until K becomes zero.",
        "The K−1 smaller rank positions have been discarded.",
        "Return the remaining minimum."
      ]
    },
    {
      "id": "source-kthsmallestmaxheap",
      "name": "Optimal — bounded max-heap",
      "sourceName": "kthSmallestMaxHeap",
      "start": 60,
      "end": 75,
      "time": "O(n log(K+1))",
      "space": "O(K+1) transient heap; O(K) retained",
      "idea": "Keep the K smallest observed values, making the largest retained value the desired rank.",
      "timeWhy": "At most n pushes and n pops in a heap containing at most K+1 elements, each O(log(K+1)).",
      "spaceWhy": "At most K+1 entries during insertion, K after pruning, plus scalar loop state; vector is passed by reference.",
      "note": "Requires 1≤K≤n. Duplicates and signed extrema work; original driver uses fixed examples.",
      "steps": [
        "Create a max-heap.",
        "Push each array value.",
        "When size exceeds K, remove the largest candidate.",
        "Return the root after reading all values."
      ],
      "editorialIndex": 1
    }
  ],
  "heap-nearly-sorted": [
    {
      "id": "source-nearlysorted",
      "name": "Optimal — K+1 candidate min-heap",
      "sourceName": "nearlySorted",
      "start": 36,
      "end": 59,
      "time": "O(n log(K+2)+1)",
      "space": "O(min(n,K+1)) auxiliary heap",
      "idea": "Exploit the displacement guarantee: the next sorted value must be among the next K+1 un-emitted candidates.",
      "timeWhy": "Each of n values enters and leaves exactly once; the transient heap never exceeds min(n,K+1). Writing each popped value to its output index costs O(1). The K+2 logarithm also covers K=0.",
      "spaceWhy": "At most K+1 un-emitted elements are held at once, capped by n. The input vector receives sorted output in place.",
      "note": "Mutates arr by reference. Requires the promised displacement bound; otherwise emitting too early may fail (e.g. [3,2,1] with K=0 is outside the contract). Works for n=0 and K=0. Driver outputs labels rather than Arena tokens.",
      "steps": [
        "Push the next unread element.",
        "As soon as heap size exceeds K, write the minimum at the next output position and pop.",
        "Safety: the write index is never beyond the currently read element.",
        "Drain the remaining heap into the array after the input scan."
      ],
      "editorialIndex": 1
    }
  ],
  "heap-merge-k-lists": [
    {
      "id": "source-mergeklistsbruteforce",
      "name": "All values — min-heap and new nodes",
      "sourceName": "mergeKListsBruteForce",
      "start": 50,
      "end": 75,
      "time": "O(K+N log(N+1))",
      "space": "O(N) heap + O(N) newly allocated output nodes",
      "idea": "Ignore the per-list order, collect every value in a min-heap, then allocate a sorted result list.",
      "timeWhy": "Scan K head pointers (including empty lists), push each of N nodes once and pop all N values. Each heap operation costs at most O(log(N+1)), and new-node/link operations are constant apart from allocation.",
      "spaceWhy": "Heap initially holds N values; result independently allocates N nodes plus a dummy head. Input lists are retained.",
      "note": "The original allocates a dummy using new without deleting it. Result nodes are a separate list; input lists remain unchanged. Source uses a heap rather than the authored collect-and-sort approach. createList and printList are driver utilities, not required calls.",
      "steps": [
        "Traverse every input list and push all node values.",
        "Allocate a dummy result head.",
        "Pop minimum values and append newly allocated nodes in order.",
        "Return the node after the dummy head."
      ],
      "relatedUtilities": [
        {
          "name": "createList",
          "start": 128,
          "end": 136
        },
        {
          "name": "printList",
          "start": 139,
          "end": 146
        }
      ]
    },
    {
      "id": "source-mergeklistsoptimal",
      "name": "Optimal — one head per list and relink nodes",
      "sourceName": "mergeKListsOptimal",
      "start": 81,
      "end": 122,
      "time": "O(K+N log(K+1))",
      "space": "O(min(K,N)) heap; O(1) other working state",
      "idea": "Use sorted-list order: every unmerged list contributes just its smallest remaining node.",
      "timeWhy": "Scan all K heads and insert nonempty ones, at most N of them. Each of N extracted nodes may enqueue its next node, so there are N pushes/pops on a heap of at most min(K,N) entries.",
      "spaceWhy": "Heap holds at most one candidate per input list. Reuses all original nodes, plus one allocated dummy head (leaked by source).",
      "note": "Mutates the existing list topology; requires separate, acyclic, nondecreasing lists. Equal keys can be extracted in arbitrary order, but sorted values are identical. The dummy allocation is not deleted. CompareNode::operator() is nested inside the selected implementation, not a standalone function; driver createList/printList are related utilities. Reference avoids the leak and handles output ownership.",
      "steps": [
        "Push each non-null head as a value/node pair; comparator orders pairs by value only.",
        "Extract the smallest head and enqueue its successor before changing links.",
        "Attach the extracted original node to the result tail.",
        "After the heap is empty terminate the tail with nullptr and return the first result node."
      ],
      "editorialIndex": 1,
      "helpers": [
        {
          "name": "operator",
          "start": 85,
          "end": 87
        }
      ],
      "relatedUtilities": [
        {
          "name": "createList",
          "start": 128,
          "end": 136
        },
        {
          "name": "printList",
          "start": 139,
          "end": 146
        }
      ]
    }
  ],
  "heap-task-scheduler": [
    {
      "id": "source-leastintervalheap",
      "name": "Max-heap — cooldown cycles",
      "sourceName": "leastIntervalHeap",
      "start": 78,
      "end": 126,
      "time": "O(N log(d+1)) = O(N+1) for d≤26",
      "space": "O(d) heap, frequency map and temporary cycle buffer",
      "idea": "Execute at most one of each available task type in a cycle of C+1 slots, prioritizing high remaining counts.",
      "timeWhy": "Count N labels, then execute exactly N task pops and at most N reinserts. Heap size ≤d≤26; hash chain work is bounded by the fixed alphabet. Each cycle executes at least one task and unused slots are added in bulk, not iterated.",
      "spaceWhy": "At most d frequency keys and d task entries across heap and buffer, plus scalar time/cycle counters.",
      "note": "Original int time overflows under the valid cooldown bound: four A tasks with C=1,000,000,000 require 3,000,000,004 intervals. Source handles empty tasks with zero, but the Arena reference uses wide arithmetic and the required driver.",
      "steps": [
        "Count task occurrences and push (remaining frequency,label) into max-heap.",
        "Set cycle=C+1; pop up to that many distinct task types and decrement counts.",
        "Hold unfinished types in a buffer until cycle ends; reinsert them.",
        "If tasks remain, add all unused cycle slots as idle time; otherwise finish with no trailing idle."
      ]
    },
    {
      "id": "source-leastintervalmath",
      "name": "Greedy formula — most frequent task frames",
      "sourceName": "leastIntervalMath",
      "start": 131,
      "end": 152,
      "time": "O(N+26) = O(N+1)",
      "space": "O(26) = O(1) counters",
      "idea": "The most frequent labels force C-slot cooldowns between repeated executions; additional tasks can fill these slots.",
      "timeWhy": "Count N labels, then scan the 26 counters to count how many tie for the maximum. Formula uses constant arithmetic; no heap and no loop proportional to C.",
      "spaceWhy": "Fixed 26-element frequency array and scalar maximum, tie count and intervals.",
      "note": "For empty tasks and C=0, all 26 zero counts tie; formula returns 25 rather than 0. Add an empty-input guard. The int product and total can overflow for valid large C; widen before multiplication. The independent authored formula remains selectable.",
      "steps": [
        "Count tasks and find maximum frequency f.",
        "Count t labels having frequency f.",
        "Compute (f−1)(C+1)+t: f−1 full frames followed by the t final maximum-frequency tasks.",
        "Return max(total tasks, frame length), since surplus tasks can fill or extend the frames."
      ]
    }
  ],
  "heap-consecutive-groups": [
    {
      "id": "source-isnstraighthand",
      "name": "Ordered map — forced smallest group start",
      "sourceName": "isNStraightHand",
      "start": 46,
      "end": 80,
      "time": "O(n log(d+1)+1)",
      "space": "O(d) ordered-map entries",
      "idea": "The smallest remaining value cannot belong to a group beginning earlier, so it must begin the next consecutive group.",
      "timeWhy": "Build d-key ordered map with n updates. Each successful inner step consumes one of n values; only one additional failed lookup can occur. Tree operations cost O(log(d+1)); no repeated full scan.",
      "spaceWhy": "One frequency record per distinct value and constant scalar variables.",
      "note": "Requires positive K. Original int start+i can overflow at INT_MAX (e.g. [INT_MAX,INT_MAX], K=2); use wide key arithmetic. The full driver also contains the invalid split identifier “isN  StraightHand” and fails to compile unchanged; selected function is intact.",
      "steps": [
        "Reject if n is not divisible by K.",
        "Count all values in std::map.",
        "Take the smallest key and require each of start,start+1,...,start+K−1, decrementing counts.",
        "Erase zero-count keys; return false on missing key, true once map is empty."
      ]
    }
  ],
  "heap-connect-ropes": [
    {
      "id": "source-mincost",
      "name": "Optimal — combine two smallest ropes",
      "sourceName": "minCost",
      "start": 44,
      "end": 75,
      "time": "O(n log(n+1)+1)",
      "space": "O(n) min-heap",
      "idea": "Every merge cost is added to the total; choosing two smallest ropes first minimizes repeated weight contributions (optimal merge pattern).",
      "timeWhy": "Push all n initial lengths individually; perform max(0,n−1) merges with two pops and one push. Each operation is logarithmic in heap size.",
      "spaceWhy": "The heap initially contains n rope lengths, then decreases one entry per merge. Scalar first, second, sum and cost are additional constant storage.",
      "note": "Despite long long sum and cost, first+second is computed in int before assignment; the queue also stores int, so reinserting a large sum narrows it. Four ropes of 1,000,000,000 require cost 8,000,000,000 and trigger overflow in the original. Use long long heap entries and operands, not only the total.",
      "steps": [
        "Push each length into a min-heap.",
        "Extract the two smallest lengths.",
        "Combine them, add the combined length to total cost and reinsert it.",
        "Repeat until fewer than two ropes remain; empty/single input costs zero."
      ]
    }
  ],
  "heap-top-k-frequent": [
    {
      "id": "source-topkfrequentmaxheap",
      "name": "Full max-heap — rank frequency pairs",
      "sourceName": "topKFrequentMaxHeap",
      "start": 38,
      "end": 63,
      "time": "O(n+d log(d+1)+K log(d+1)) expected; O(n·d+d log(d+1)+K log(d+1)) worst hash work",
      "space": "O(d) frequency map + O(d) heap + O(K) output",
      "idea": "Count frequencies and use the maximum lexicographic (frequency,value) pair to retrieve the highest-ranked elements.",
      "timeWhy": "Expected constant hash operations for n counts (worst up to d collisions per update); push d pairs individually, then pop K pairs at logarithmic heap cost.",
      "spaceWhy": "Frequency map and heap each hold d distinct keys/pairs, plus K returned elements.",
      "note": "The source uses descending numeric value for ties, while Arena requires ascending value. For [4,-2,4,-2,0,0], K=2, original max-heap returns [4,0] rather than [−2,0]. It is valid for unrestricted tied output, but not this deterministic contract.",
      "steps": [
        "Count every value in unordered_map.",
        "Push all (frequency,value) pairs into the max-heap.",
        "Pop at most K pairs and append each value.",
        "Return values in descending frequency, with descending value for frequency ties."
      ]
    },
    {
      "id": "source-topkfrequentminheap",
      "name": "Bounded min-heap — frequency pairs",
      "sourceName": "topKFrequentMinHeap",
      "start": 69,
      "end": 96,
      "time": "O(n+d log(K+2)+K log(K+1)) expected; O(n·d+d log(K+2)+K log(K+1)) worst hash work",
      "space": "O(d) frequency map + O(K+1) transient heap + O(K) output",
      "idea": "Retain K lexicographically largest (frequency,value) pairs, dropping the smallest pair whenever the heap exceeds K.",
      "timeWhy": "Count frequencies in expected O(n) time (worst O(n·d)); process d distinct keys with at most one push/pop each on a K+1 heap; drain K retained pairs.",
      "spaceWhy": "The frequency map still contains all d keys, so total extra storage is not O(K) alone. Heap stores at most K+1 pairs and result has K entries.",
      "note": "Tie handling drops the smaller value, opposite to the Arena requirement, and draining yields ascending frequency order. For [4,-2,4,-2,0,0], K=2, original returns [0,4] rather than [−2,0]. For distinct frequencies [1,1,1,2,2,3], K=2, returns [2,1]. Reference uses a different priority comparison and reverses extraction; K=0 is safe.",
      "steps": [
        "Count frequencies.",
        "Push each (frequency,value) into a min-heap.",
        "If size exceeds K, pop the lexicographically smallest pair.",
        "Drain heap into the answer, smallest retained pair first."
      ]
    }
  ],
  "heap-kth-largest-stream": [
    {
      "id": "source-kthlargest",
      "name": "Bounded min-heap — stream rank",
      "sourceName": "KthLargest",
      "start": 47,
      "end": 80,
      "time": "Construction O(n log(K+1)+1); add amortized O(log(K+1))",
      "space": "O(min(seen,K)+1) transient heap; O(K) bound",
      "idea": "Maintain only the K largest observations so far, including duplicates, and use the minimum retained value as rank K.",
      "timeWhy": "Constructor pushes each initial observation and trims if needed. add performs one push and at most one pop; heap operations take O(log(K+1)), with amortized vector growth. Occasional backing-vector growth can cost O(K) for an individual add.",
      "spaceWhy": "At most K+1 entries transiently; between operations retains min(seen,K), so never needs all stream values.",
      "note": "When fewer than K observations exist, source returns the current minimum instead of NONE: with K=3, empty start, add(−5), add(7) both return −5. K=0 is invalid because trimming leaves no root. Practice explicitly reports NONE until enough values exist.",
      "steps": [
        "Store positive K and initialize an empty min-heap.",
        "For each initial value push and trim when size>K.",
        "For add, push the new value and pop once if oversized.",
        "Return the root; it represents rank K only when at least K values have arrived."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "add",
          "start": 67,
          "end": 79
        }
      ]
    }
  ],
  "heap-median-stream": [
    {
      "id": "source-medianfinder",
      "name": "Two heaps — balanced lower and upper halves",
      "sourceName": "MedianFinder",
      "start": 57,
      "end": 99,
      "time": "ADD amortized O(log(m+1)); MEDIAN O(1); construction O(1)",
      "space": "O(m) stored observations",
      "idea": "Maintain maxheap for the lower half and minheap for the upper half; the lower half may contain one extra entry.",
      "timeWhy": "Each add performs a push and at most one cross-heap transfer; both heap sizes are bounded by m. Default vector backing grows amortized; a single insertion can occasionally cost O(m) for reallocation. findMedian reads at most two roots and computes one average.",
      "spaceWhy": "All m observations appear once across the two heaps, plus constant scalar state.",
      "note": "Calling findMedian on an empty stream dereferences empty heap tops; source assumes at least one observation. Practice returns NONE for empty queries. Casting each root before addition correctly avoids signed integer overflow at INT_MIN and INT_MAX. Original driver prints human-readable labels instead of the Arena protocol.",
      "steps": [
        "Insert into lower heap if empty or num≤lower maximum; otherwise insert into upper heap.",
        "If lower size exceeds upper size+1, move lower maximum to upper.",
        "If upper size exceeds lower size, move upper minimum to lower.",
        "For odd count return lower maximum; for even count average the two roots, casting each to double first."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "addNum",
          "start": 66,
          "end": 87
        },
        {
          "name": "findMedian",
          "start": 89,
          "end": 98
        }
      ]
    }
  ],
  "greedy-assign-cookies": [
    {
      "id": "source-findcontentchildren",
      "name": "Optimal — smallest sufficient cookie",
      "sourceName": "findContentChildren",
      "start": 24,
      "end": 44,
      "time": "O(n log(n+1)+m log(m+1)+1)",
      "space": "O(log(n+1)+log(m+1)) typical sort stack; O(1) scan state",
      "idea": "Sort requests and cookies so the smallest remaining sufficient cookie can satisfy the smallest remaining request. An undersized cookie cannot satisfy any later request.",
      "timeWhy": "Two std::sort calls cost O(n log(n+1)+m log(m+1)) comparisons; the cookie pointer advances at most m times, and the request pointer at most n times.",
      "spaceWhy": "Both input vectors are sorted in place; no new arrays. Typical introsort recursion uses logarithmic stack; the scan has three scalar counters.",
      "steps": [
        "Sort greed factors and cookie sizes in nondecreasing order.",
        "Compare smallest remaining request with next cookie.",
        "If the cookie suffices, match them and advance the request; this never needs a larger cookie than necessary.",
        "Advance cookie even if rejected; stop when either list ends."
      ],
      "note": "Mutates both input vectors. Equal/zero sizes and empty arrays work. Exchange argument: any optimal matching can give the smallest adequate cookie to the easiest remaining request, swapping its former recipient to a larger cookie if needed.",
      "editorialIndex": 1
    }
  ],
  "greedy-fractional-knapsack": [
    {
      "id": "source-knapsack",
      "name": "Greedy — descending value density",
      "sourceName": "knapsack",
      "start": 32,
      "end": 59,
      "time": "O(n log(n+1)+1)",
      "space": "O(n) copied price/weight arrays and pair vector; typical O(log(n+1)) sort stack",
      "idea": "Take highest value per unit weight first. Exchanging any assigned lower-density weight for unused higher-density weight cannot decrease value.",
      "timeWhy": "Copy the two n-element vectors, build n pairs, sort by a constant-time density comparator, then visit at most n items.",
      "spaceWhy": "Both vectors are passed by value, so copies plus the n-pair buffer require O(n) storage; returned double and remaining capacity are scalar.",
      "steps": [
        "Pair price with positive weight for each item.",
        "Sort by decreasing floating-point price/weight using comparator.",
        "If the whole item fits, add its value and reduce remaining capacity.",
        "Otherwise take the remaining weight fraction of that item and stop."
      ],
      "note": "Requires positive weights and nonnegative values. Source int capacity cannot represent the full allowed C≤100,000,000,000; original main also reads int. Source computes double fractions and prints default significant-digit precision (e.g. 1/128 at capacity 1 prints 0.0078125, not the required 0.007813). The independent reference uses exact cross-products, wide capacity and integer half-up rounding to six decimals. Fractional choice is not valid for 0/1 knapsack.",
      "helpers": [
        {
          "name": "comparator",
          "start": 17,
          "end": 21
        }
      ]
    }
  ],
  "greedy-lemonade-change": [
    {
      "id": "source-lemonadechange",
      "name": "Optimal — preserve small bills",
      "sourceName": "lemonadeChange",
      "start": 21,
      "end": 57,
      "time": "O(n+1)",
      "space": "O(1) working state",
      "idea": "Use 10+5 change for a 20 bill whenever available, because keeping two additional 5 bills preserves more ways to make future change.",
      "timeWhy": "Scan each of n bills once, performing constant branch and counter work.",
      "spaceWhy": "Two counters (5-unit and 10-unit bills); 20-unit bills never contribute to feasible change for valid payments.",
      "steps": [
        "For payment 5, collect it without change.",
        "For payment 10, spend one 5 and collect one 10; reject if no 5 remains.",
        "For payment 20, prefer 10+5, otherwise spend three 5 bills.",
        "If neither option is possible return false; otherwise finish true."
      ],
      "note": "Only payments 5,10,20 are valid (all other values are treated by the source as 20). Empty input returns true. Original driver emits lowercase true/false; Arena uses YES/NO.",
      "editorialIndex": 1
    }
  ],
  "greedy-wildcard-parentheses": [
    {
      "id": "source-recursion",
      "name": "Brute force — enumerate wildcard interpretations",
      "sourceName": "recursion",
      "start": 49,
      "end": 52,
      "time": "O(n·3^w) upper bound, w wildcard characters; O(3^n) worst-case upper bound",
      "space": "O(n) recursion stack + O(n) by-value input copy",
      "idea": "Track the unmatched-opening count and branch into empty, close and open interpretations of each wildcard. Reject prefixes whose unmatched count becomes negative.",
      "timeWhy": "Each non-wildcard character introduces a single recursive edge; each wildcard can introduce three. At most 3^w full interpretations, each of length n, giving O(n·3^w); the full branching tree over n levels is also bounded by O(3^n). Short circuit and invalid prefixes prune work, but no memoization.",
      "spaceWhy": "Recursion depth at most n+1, with scalar position/count per frame; wrapper copies the string once, helper uses a reference.",
      "steps": [
        "Start helper(s,0,0).",
        "Reject any state with open<0; accept at end only if open=0.",
        "For an opening or closing bracket follow the corresponding single state transition.",
        "For a wildcard try empty, close and open recursively, stopping at the first successful branch."
      ],
      "note": "Supports only the three permitted characters. Exponential work and deep recursion make this unsuitable for n=100,000. Original driver calls recursion before greedy, so large inputs can stall even though the greedy function is efficient. The independent rolling-state authored method remains a different algorithm.",
      "helpers": [
        {
          "name": "helper",
          "start": 25,
          "end": 47
        }
      ]
    },
    {
      "id": "source-greedy",
      "name": "Optimal — feasible open-count range",
      "sourceName": "greedy",
      "start": 61,
      "end": 142,
      "time": "O(n+1)",
      "space": "O(n) by-value input copy; O(1) working state",
      "idea": "All feasible nonnegative unmatched-opening counts form a contiguous interval. Its lower and upper endpoints are sufficient; no interpretation tree is needed.",
      "timeWhy": "Each character changes both endpoints using a constant number of operations; a negative upper endpoint ends the scan early. Copying the input adds O(n) work.",
      "spaceWhy": "Two count variables and loop state are constant beyond the by-value string copy.",
      "steps": [
        "Initialize minn=maxx=0.",
        "For opening add one to both; for closing subtract one from both; for wildcard subtract one from lower and add one to upper.",
        "Reject if maxx<0; otherwise intersect the feasible interval with nonnegative counts by clamping minn to zero.",
        "Accept if the final lower endpoint is zero."
      ],
      "note": "Handles empty string at function level. Original driver reads a token and runs the expensive recursion first, then prints labelled true/false values; use the independent reference for large inputs and Arena output.",
      "editorialIndex": 1
    }
  ],
  "greedy-maximum-meetings": [
    {
      "id": "source-maxmeetings",
      "name": "Earliest finish — preserve original indices",
      "sourceName": "maxMeetings",
      "start": 36,
      "end": 66,
      "time": "O(n log(n+1)+1)",
      "space": "O(n) meeting records and returned indices; typical O(log(n+1)) sort stack",
      "idea": "Choose the earliest finishing compatible meeting, leaving the largest possible future availability. Ties in finishing time use the smaller original index.",
      "timeWhy": "Build n records and sort them by finish then input index. Scan each once; finally sort up to n chosen indices, so total O(n log(n+1)).",
      "spaceWhy": "An n-record vector contains start, finish and original index; the result stores up to n indices. Inputs are passed by reference but not reordered.",
      "steps": [
        "Create records with one-based positions.",
        "Sort by ascending finish time, then ascending position.",
        "Select a meeting if its start is strictly greater than the previous selected finish; update finish.",
        "Sort chosen one-based positions before returning."
      ],
      "note": "The source initializes endTime=−1, incorrectly rejecting valid negative or −1 start times. For starts [−5,−4,−2], finishes [−4,−3,−1], original returns an empty list rather than [1,3]. Practice uses a first-selection guard or a wide sentinel. Equal endpoints are incompatible here (start must be strictly greater); driver prints no EMPTY marker when no meeting is selected.",
      "helpers": [
        {
          "name": "comparator",
          "start": 19,
          "end": 26
        }
      ]
    }
  ],
  "greedy-jump-reachable": [
    {
      "id": "source-canjump",
      "name": "Optimal — expand reachable frontier",
      "sourceName": "canJump",
      "start": 20,
      "end": 39,
      "time": "O(n)",
      "space": "O(1) working state",
      "idea": "Reachable indices form a contiguous prefix because jumps may land at any index up to their maximum length. Maintain its farthest endpoint.",
      "timeWhy": "Each reachable index is visited at most once. An unreachable index ends the scan; reaching or crossing the final index ends it successfully.",
      "spaceWhy": "One farthest boundary and scan index, without a DP table.",
      "steps": [
        "Set maxReach=0.",
        "Scan indices in order; reject when i>maxReach.",
        "Extend maxReach by max(maxReach,i+nums[i]).",
        "Return true immediately when maxReach≥n−1."
      ],
      "note": "Assumes nonempty input and nonnegative maximum jumps. Under n≤100,000 and jump≤10⁹, i+nums[i] fits int. n=1 is already reachable. Driver prints true/false instead of YES/NO.",
      "editorialIndex": 1
    }
  ],
  "greedy-jump-minimum": [
    {
      "id": "source-jumprange",
      "name": "BFS layers — explicit index ranges",
      "sourceName": "jumpRange",
      "start": 35,
      "end": 57,
      "time": "O(n) for reachable inputs; may not terminate if unreachable",
      "space": "O(1) working state",
      "idea": "Treat indices requiring the same number of jumps as a contiguous BFS layer. The union of jumps from its positions reaches the next farthest endpoint.",
      "timeWhy": "On reachable arrays, [l,r] strictly progresses and each index before reaching the target is scanned at most once, giving linear total work. On unreachable arrays the frontier can fail to advance; the outer while then has no guaranteed termination.",
      "spaceWhy": "Five scalar boundaries/counters replace a BFS queue.",
      "steps": [
        "Start at layer [0,0] with zero jumps.",
        "Scan all indices in the current layer and compute the farthest extension.",
        "Set next layer start to r+1 and end to farthest; increment jump count.",
        "Stop when the right boundary reaches n−1."
      ],
      "note": "Source assumes reachability. On [1,0,1], the frontier stagnates, subsequently becomes an empty range, and the loop does not terminate. Add a no-progress guard and return −1; the independent practice solution supports unreachable arrays. Do not run this original method on unreachable inputs."
    },
    {
      "id": "source-jumpgreedy",
      "name": "BFS layers — single forward scan",
      "sourceName": "jumpGreedy",
      "start": 77,
      "end": 96,
      "time": "O(n)",
      "space": "O(1) working state",
      "idea": "Track the current layer end and farthest next boundary during a single scan, committing one jump at each layer boundary.",
      "timeWhy": "The outer loop traverses n−1 positions; every step updates a maximum and possibly advances the boundary in constant time.",
      "spaceWhy": "Three scalar counters (jumps, currEnd, farthest) and index; no copied array.",
      "steps": [
        "Initialize jumps=0 and both boundaries to zero.",
        "For each index before the last, update farthest from its maximum jump.",
        "At currEnd, increment jumps and set currEnd to farthest.",
        "Return total completed layers."
      ],
      "note": "Source assumes reachability and never checks a stalled frontier. [1,0,1] returns 2 rather than −1; [0,1] returns 1. The independent practice solution detects failure and only visits reachable indices. A single-element input requires zero jumps."
    }
  ],
  "greedy-minimum-platforms": [
    {
      "id": "source-minplatform",
      "name": "Two-pointer sweep — simultaneous arrivals first",
      "sourceName": "minPlatform",
      "start": 35,
      "end": 65,
      "time": "O(n log(n+1)+1)",
      "space": "O(log(n+1)) typical sort stack; O(1) scan state",
      "idea": "Peak concurrent train occupancy equals the minimum number of platforms. Sort starts and ends separately to merge their event order.",
      "timeWhy": "Sort two n-element arrays, then advance at most n arrivals and n departures. Each event changes occupancy in constant time.",
      "spaceWhy": "Both arrays are sorted in place; no extra event buffer. Typical sorting stack is logarithmic; the sweep uses scalar indices/counters.",
      "steps": [
        "Sort arrivals and departures independently.",
        "Assume first arrival occupies a platform; set i=1,j=0.",
        "If next arrival≤earliest unprocessed departure, increment occupancy; otherwise release that departure.",
        "Track the maximum occupied platforms as arrival events are processed."
      ],
      "note": "Original returns 1 for n=0 because occupancy is initialized to one; expected 0. Simultaneous arrival/departure requires two platforms (≤ branch handles this). Valid paired times must satisfy arrival≤departure. Both input arrays are mutated."
    }
  ],
  "greedy-job-sequencing": [
    {
      "id": "source-jobsequencing",
      "name": "Greedy — latest free slot by backward scan",
      "sourceName": "jobSequencing",
      "start": 49,
      "end": 86,
      "time": "O(n log(n+1)+D+n·min(n,D)+1), D=max deadline for n>0",
      "space": "O(n+D) job records and explicit slot vector",
      "idea": "Process jobs in decreasing profit, placing each in its latest available positive slot. Keeping earlier slots free preserves scheduling flexibility for shorter deadlines.",
      "timeWhy": "Build/sort n job records. max_element scans n deadlines, and initializing slots costs Θ(D+1). Each job scans at most min(n,D) occupied slots before finding a free slot or reaching zero, plus constant work. Thus search is O(n·min(n,D)); raw D allocation cannot be ignored.",
      "spaceWhy": "A job-pair vector contains n entries; slots is allocated with D+1 ints, not capped by n. Results contain two ints.",
      "steps": [
        "Store (deadline,profit) records and sort by descending profit, earlier deadline on ties.",
        "Find the largest deadline and initialize slots as unoccupied.",
        "For each job start at its deadline and walk backward past occupied slots.",
        "If a positive slot remains, occupy it and add its profit; return scheduled count and total profit."
      ],
      "note": "Dereferences max_element on empty input. A deadline of 10⁹ requests roughly 4 GB for the raw slot vector despite at most n jobs. totalProfit is int; three profits of 10⁹ overflow. Nonnegative profits mean zero-profit feasible jobs can increase count without reducing maximum profit. Arena caps effective slots at n, uses predecessor DSU and 64-bit profit.",
      "helpers": [
        {
          "name": "comparator",
          "start": 22,
          "end": 32
        }
      ]
    }
  ],
  "greedy-candy-allocation": [
    {
      "id": "source-candy",
      "name": "Two directional passes — combine lower bounds",
      "sourceName": "candy",
      "start": 37,
      "end": 77,
      "time": "O(n+1)",
      "space": "O(n) two count arrays",
      "idea": "A child must exceed its lower-rated neighbors. The smallest feasible count at each index is the maximum of its increasing-run requirements from left and right.",
      "timeWhy": "Allocate two n-element vectors, run one forward pass, one backward pass and one summation: each is linear.",
      "spaceWhy": "Two n-entry integer arrays contain the directional lower bounds; scalar total plus input reference.",
      "steps": [
        "Set first left count and last right count to one.",
        "Forward: if rating strictly exceeds preceding rating, use preceding count+1, otherwise reset one.",
        "Backward: repeat using the following rating.",
        "Sum max(left[i],right[i]) to satisfy both inequalities with minimum allocation."
      ],
      "note": "Original indexes left[0] and right[n−1] even when n=0, which is undefined. int totalCandies can overflow: a strictly increasing sequence of 100,000 ratings needs 5,000,050,000 candies. Equal ratings impose no strict inequality. Reference handles empty input and 64-bit sum."
    }
  ],
  "greedy-shortest-job-first": [
    {
      "id": "source-averagewaitingtime",
      "name": "Optimal order — shortest duration first",
      "sourceName": "averageWaitingTime",
      "start": 28,
      "end": 43,
      "time": "O(n log(n+1)+1)",
      "space": "O(log(n+1)) typical sort stack; O(1) scan state",
      "idea": "All jobs are available initially. Swapping adjacent jobs with durations a>b to b,a reduces total waiting by a−b without changing later jobs’ waits.",
      "timeWhy": "Sort burst times; then add prefix durations for the first n−1 jobs (the final job duration affects no later wait). Total O(n log(n+1)).",
      "spaceWhy": "Input sorted by reference; two long long accumulators and scalar index beyond typical sorting stack.",
      "steps": [
        "Sort nonnegative burst times in ascending order.",
        "Initialize elapsed and total wait to zero.",
        "For each job except the last add its duration to elapsed and add elapsed as the next job’s wait.",
        "Divide total by number of jobs, flooring because all values are nonnegative."
      ],
      "note": "For n=0, bt.size()−1 underflows as size_t, and the scan attempts invalid indexing (division would also be by zero). Return type is int despite long long accumulators: six jobs of duration 10⁹ have floor average 2,500,000,000, outside int range. Reference returns a wide integer; source mutates bt."
    }
  ],
  "greedy-lru-page-faults": [
    {
      "id": "source-pagefaults",
      "name": "Optimal — hash lookup + doubly linked recency list",
      "sourceName": "pageFaults",
      "start": 26,
      "end": 70,
      "time": "O(n+1) expected; O(n·min(n,C)+n+1) worst hash work",
      "space": "O(min(n,C)) working entries for C>0",
      "idea": "Maintain the most-recently-used page at the list front and least-recently-used at the back. A hash map links each resident page to its list iterator.",
      "timeWhy": "For every request, expected constant hash lookup/insert/erase plus constant-time list insertion/erasure. With collisions a hash operation can scan at most min(n,C) keys; list operations remain constant.",
      "spaceWhy": "Each resident page occupies one list node and one hash record; at most min(n,C) stay resident. Driver uses a variable-length stack array of n input pages separately.",
      "steps": [
        "Look up requested page in the map.",
        "On a miss, increment faults; if the cache is full, remove the tail and its map key.",
        "Push the requested page at the front and store its iterator.",
        "On a hit, erase the old list node and reinsert at front, updating its iterator without a fault."
      ],
      "note": "For C=0 with any request, lru.size()==C is true on an empty list and lru.back()/pop_back() are invalid. Correct zero-capacity result is N faults. Original main uses int pages[N], a GNU variable-length-array extension rather than standard C++. Reference uses a zero-capacity guard and valid owned storage."
    }
  ],
  "greedy-insert-interval": [
    {
      "id": "source-insertinterval",
      "name": "Optimal — three sorted segments",
      "sourceName": "insertInterval",
      "start": 24,
      "end": 67,
      "time": "O(n+1)",
      "space": "O(n+1) returned intervals; O(1) working state beyond output",
      "idea": "Closed nonoverlapping sorted intervals split into an untouched prefix, one continuous overlapping block and an untouched suffix.",
      "timeWhy": "Index i moves only forward; each existing interval is copied or merged once. Each interval has two endpoints, so constant work per element and amortized output append.",
      "spaceWhy": "Up to n+1 two-endpoint intervals in result; only scan index and two mutable insertion endpoints beyond output.",
      "steps": [
        "Copy all intervals ending strictly before new start.",
        "While next start≤new end, expand new interval using min start and max end.",
        "Append the final merged insertion interval.",
        "Copy all remaining intervals, which must be strictly later."
      ],
      "note": "Mutates newInterval through its reference, unlike a nonmutating API. Existing intervals stay unchanged. Touching closed intervals merge; original works on empty input and signed endpoint extrema.",
      "editorialIndex": 1
    }
  ],
  "greedy-merge-intervals": [
    {
      "id": "source-mergeintervals",
      "name": "Sort and merge — last result interval",
      "sourceName": "mergeIntervals",
      "start": 23,
      "end": 45,
      "time": "O(n log(n+1)+1)",
      "space": "O(n) returned intervals; typical O(log(n+1)) sort stack",
      "idea": "After sorting by start, only the last result interval can overlap the next one. Maintain sorted, disjoint output while extending its last end if necessary.",
      "timeWhy": "std::sort compares fixed two-endpoint records in O(n log(n+1)) comparisons; one linear pass performs constant endpoint work per record.",
      "spaceWhy": "Output may hold n intervals. Sorting mutates the input with typical logarithmic stack; scan state is constant beyond result.",
      "steps": [
        "Sort input interval vectors lexicographically by start then end.",
        "Append the first interval or any interval starting strictly after the current last end.",
        "Otherwise merge by replacing last end with max(last end,current end).",
        "Return the disjoint merged sequence."
      ],
      "note": "Input is sorted in place. Touching closed endpoints merge because the separate-interval test is strict. Empty input returns an empty vector; original driver prints nothing instead of EMPTY.",
      "editorialIndex": 0
    }
  ],
  "greedy-nonoverlapping-intervals": [
    {
      "id": "source-eraseoverlapintervals",
      "name": "Earliest finish — count rejected intervals",
      "sourceName": "eraseOverlapIntervals",
      "start": 32,
      "end": 59,
      "time": "O(n log(n+1)+1)",
      "space": "O(log(n+1)) typical sort stack; O(1) scan state",
      "idea": "Keep an interval ending as early as possible: replacing the first retained interval in any optimal feasible subset with this one cannot reduce future choices. Rejected count is n minus maximum retained count.",
      "timeWhy": "Sort n interval records using their ending time, then scan n−1 remaining intervals once. No nested search is needed.",
      "spaceWhy": "Sort modifies the original vector. Only prevEnd, removals and loop index beyond typical sorting stack.",
      "steps": [
        "Sort by nondecreasing end time.",
        "Keep the first interval and set prevEnd to its finish.",
        "If next start<prevEnd, count one removal; keep the earliest previous finish.",
        "Otherwise keep current and update prevEnd; return removal count."
      ],
      "note": "Original accesses intervals[0] on empty input; Arena expects zero for n=0. Here touching endpoints are compatible (start==prevEnd is accepted), deliberately different from closed interval merging or strict meeting scheduling. Ties in finish cannot affect the maximum count. Input is mutated."
    }
  ],
  "bt-create-tree": [
    {
      "id": "source-createbinarytree",
      "name": "Fixed example — link four raw nodes",
      "sourceName": "createBinaryTree",
      "start": 18,
      "end": 31,
      "time": "O(1) fixed construction",
      "space": "O(1) four allocated nodes",
      "idea": "Construct a particular tree with root 1, left 2, right 3 and 3’s left child 4; Node initializes both child pointers to null.",
      "timeWhy": "Exactly four allocations and three child assignments, independent of any input size; allocator implementation cost is separate.",
      "spaceWhy": "Four raw heap-allocated Node objects and one root pointer. The returned tree is the output.",
      "steps": [
        "Allocate root node 1.",
        "Attach node 2 as its left child and 3 as its right child.",
        "Attach node 4 as the right subtree’s left child.",
        "Return root; absent links remain nullptr."
      ],
      "note": "Not a general input-driven constructor: source always constructs the four-node example. It cannot represent arbitrary input, empty trees or duplicate values without changing the caller. Ownership of raw nodes belongs to the caller; Arena uses owned nodes and compact BFS tokens, including the value −1."
    }
  ],
  "bt-recursive-orders": [
    {
      "id": "source-preordertraversal",
      "name": "Recursive preorder — root, left, right",
      "sourceName": "preorderTraversal",
      "start": 49,
      "end": 56,
      "time": "O(n+1)",
      "space": "O(h) recursion stack + O(n) returned values",
      "idea": "Process each node exactly once, positioning the visit relative to its two recursive subtree calls to obtain the required ordering.",
      "timeWhy": "Every non-null node contributes one visit and two child calls, including at most n+1 null calls; vector appends are amortized constant.",
      "spaceWhy": "At most h non-null recursion frames (plus one null call); wrapper stores n result entries. The helper receives the result by reference.",
      "steps": [
        "Create an empty answer vector.",
        "If the current pointer is null, return immediately.",
        "Append the node value, recurse left, then recurse right.",
        "Return the accumulated vector from the wrapper."
      ],
      "note": "This wrapper returns only one traversal. The independent authored reference returns all three in one lesson. Duplicate values are valid because recursion follows links, not values; maximum height 512 is part of the Arena contract.",
      "helpers": [
        {
          "name": "preorder",
          "start": 39,
          "end": 47
        }
      ]
    },
    {
      "id": "source-inordertraversal",
      "name": "Recursive inorder — left, root, right",
      "sourceName": "inorderTraversal",
      "start": 29,
      "end": 36,
      "time": "O(n+1)",
      "space": "O(h) recursion stack + O(n) returned values",
      "idea": "Process each node exactly once, positioning the visit relative to its two recursive subtree calls to obtain the required ordering.",
      "timeWhy": "Every non-null node contributes one visit and two child calls, including at most n+1 null calls; vector appends are amortized constant.",
      "spaceWhy": "At most h non-null recursion frames (plus one null call); wrapper stores n result entries. The helper receives the result by reference.",
      "steps": [
        "Create an empty answer vector.",
        "If the current pointer is null, return immediately.",
        "Recurse left, append the node value, then recurse right.",
        "Return the accumulated vector from the wrapper."
      ],
      "note": "This wrapper returns only one traversal. The independent authored reference returns all three in one lesson. Duplicate values are valid because recursion follows links, not values; maximum height 512 is part of the Arena contract.",
      "helpers": [
        {
          "name": "inorder",
          "start": 18,
          "end": 27
        }
      ]
    },
    {
      "id": "source-postordertraversal",
      "name": "Recursive postorder — left, right, root",
      "sourceName": "postorderTraversal",
      "start": 70,
      "end": 77,
      "time": "O(n+1)",
      "space": "O(h) recursion stack + O(n) returned values",
      "idea": "Process each node exactly once, positioning the visit relative to its two recursive subtree calls to obtain the required ordering.",
      "timeWhy": "Every non-null node contributes one visit and two child calls, including at most n+1 null calls; vector appends are amortized constant.",
      "spaceWhy": "At most h non-null recursion frames (plus one null call); wrapper stores n result entries. The helper receives the result by reference.",
      "steps": [
        "Create an empty answer vector.",
        "If the current pointer is null, return immediately.",
        "Recurse left, recurse right, then append the node value.",
        "Return the accumulated vector from the wrapper."
      ],
      "note": "This wrapper returns only one traversal. The independent authored reference returns all three in one lesson. Duplicate values are valid because recursion follows links, not values; maximum height 512 is part of the Arena contract.",
      "helpers": [
        {
          "name": "postorder",
          "start": 59,
          "end": 68
        }
      ]
    }
  ],
  "bt-all-orders-one-stack": [
    {
      "id": "source-preinposttraversal",
      "name": "One stack — three visit states",
      "sourceName": "preInPostTraversal",
      "start": 17,
      "end": 72,
      "time": "O(n+1)",
      "space": "O(h) work stack + O(n) returned values",
      "idea": "Simulate three recursive visit points with a state-numbered frame: before left, between left/right, after right.",
      "timeWhy": "Each node is pushed/popped at most three times, once per state. Each append and child scheduling step is amortized constant.",
      "spaceWhy": "At most h pending ancestor frames plus a current frame. Three n-value result vectors are returned; the initializer-list return copies these vectors but remains O(n) output/storage.",
      "steps": [
        "Push root with state 1 after checking empty.",
        "State 1: append preorder, push state 2, then push left child in state 1.",
        "State 2: append inorder, push state 3, then push right child.",
        "State 3: append postorder; when stack empties return all three arrays."
      ],
      "note": "No tree mutation or native recursion. Empty root returns three empty vectors. Three arrays and their temporary copies are not constant auxiliary space if counting output construction.",
      "editorialIndex": 1
    }
  ],
  "bt-level-order": [
    {
      "id": "source-levelorder",
      "name": "BFS — whole level at a time",
      "sourceName": "levelOrder",
      "start": 17,
      "end": 48,
      "time": "O(n+1)",
      "space": "O(w) queue + O(n) returned values",
      "idea": "Use FIFO order to visit nodes by increasing depth and left-to-right within each level.",
      "timeWhy": "Every node enters and leaves the queue once. The level size snapshot partitions the n visits; copying each completed level into the result costs O(n) total.",
      "spaceWhy": "Queue contains unprocessed nodes from the current level and children from the next; at most O(w), with a current O(w) level vector and O(n) result.",
      "steps": [
        "Return an empty result for null root; otherwise enqueue root.",
        "At each outer iteration record queue size.",
        "Pop exactly that many nodes, append values, enqueue left then right children.",
        "Append completed level and repeat."
      ],
      "note": "w counts actual nodes on a level, not the gap-inclusive width of the width lesson. Empty tree returns an empty vector, and the Arena driver emits EMPTY.",
      "editorialIndex": 1
    }
  ],
  "bt-iterative-preorder": [
    {
      "id": "source-preorder",
      "name": "Explicit stack — push right before left",
      "sourceName": "preorder",
      "start": 18,
      "end": 39,
      "time": "O(n+1)",
      "space": "O(h) work stack + O(n) returned values",
      "idea": "Processing a node immediately is preorder; LIFO order means right must be pushed before left.",
      "timeWhy": "Each node is pushed and popped once. Appending one value per node costs amortized O(1).",
      "spaceWhy": "At most one postponed right branch per ancestor plus the active node, hence O(h) pending nodes, not O(w). Output holds n values.",
      "steps": [
        "Check null root and push otherwise.",
        "Pop and append its value.",
        "Push right child if present, then left child if present.",
        "Repeat until the explicit stack is empty."
      ],
      "note": "Works on skewed trees without native recursion. Duplicate values do not affect traversal.",
      "editorialIndex": 1
    }
  ],
  "bt-iterative-inorder": [
    {
      "id": "source-inorder",
      "name": "Explicit stack — save pending ancestors",
      "sourceName": "inorder",
      "start": 18,
      "end": 44,
      "time": "O(n+1)",
      "space": "O(h) work stack + O(n) returned values",
      "idea": "Keep a node pending until its entire left subtree has been processed; then visit it and descend into its right subtree.",
      "timeWhy": "Every node is pushed once during left descent, popped once, and appended once, so nested while loops are amortized linear.",
      "spaceWhy": "The stack stores a single chain of pending ancestors of length at most h. Result contains n values.",
      "steps": [
        "Initialize node=root and an empty stack.",
        "While node is non-null, push it and move left.",
        "Pop the deepest pending ancestor and append the value.",
        "Move to its right child; repeat while either cursor or stack remains."
      ],
      "note": "No BST assumption: inorder is sorted only for a suitable BST, not an arbitrary binary tree. Empty root returns an empty vector.",
      "editorialIndex": 1
    }
  ],
  "bt-iterative-postorder-two-stacks": [
    {
      "id": "source-postorder",
      "name": "Two stacks — reverse root-right-left",
      "sourceName": "postorder",
      "start": 17,
      "end": 49,
      "time": "O(n+1)",
      "space": "O(n) two stacks + O(n) returned values",
      "idea": "First generate root-right-left order, then reverse that order by popping a second stack to obtain left-right-root.",
      "timeWhy": "Each node enters/exits the first stack and the second stack once: constant operations per node.",
      "spaceWhy": "The second stack retains all n node pointers before output. First stack is O(h), so together O(n); the output also holds n values.",
      "steps": [
        "Push root onto first stack unless null.",
        "Pop first stack, push node onto second stack, then push left followed by right child.",
        "Continue until first stack is empty.",
        "Pop second stack to emit postorder."
      ],
      "note": "Left-before-right push is deliberately opposite to iterative preorder because the second stack reverses the traversal. Empty input handled.",
      "editorialIndex": 1
    }
  ],
  "bt-iterative-postorder-one-stack": [
    {
      "id": "source-postorder",
      "name": "One stack — collapse completed right chains",
      "sourceName": "postorder",
      "start": 17,
      "end": 61,
      "time": "O(n+1)",
      "space": "O(h) work stack + O(n) returned values",
      "idea": "After exhausting a left descent, visit an ancestor only when its right subtree is absent or just completed.",
      "timeWhy": "Each node is pushed and popped once. The inner while collapses ancestors whose right child just finished; every iteration pops one node, so total O(n).",
      "spaceWhy": "A stack of pending ancestors fits O(h), and curr/temp are scalar pointers. Returned order occupies O(n).",
      "steps": [
        "Descend left, pushing each non-null node.",
        "When curr is null, examine the top node’s right child.",
        "If absent, pop and emit the node; repeatedly pop ancestors whose right child is exactly the completed pointer.",
        "If a right child exists before completion, move curr there; continue until stack is empty."
      ],
      "note": "The source uses pointer equality for completed right branches, not value equality, so duplicate values are safe. Different bookkeeping from a persistent last-visited pointer, but same stack-based postorder semantics.",
      "editorialIndex": 1
    }
  ],
  "bt-maximum-depth": [
    {
      "id": "source-maxdepth",
      "name": "Recursive height recurrence",
      "sourceName": "maxDepth",
      "start": 28,
      "end": 36,
      "time": "O(n+1)",
      "space": "O(h) recursion stack",
      "idea": "Height is one plus the maximum of the two child heights; missing children have height zero.",
      "timeWhy": "Exactly one recursive call per real node and each missing child; combining two integer heights is constant.",
      "spaceWhy": "Longest branch contributes h recursive frames plus base case; no output container.",
      "steps": [
        "Return zero for a null root.",
        "Recursively obtain left height.",
        "Recursively obtain right height.",
        "Return 1+max(left,right), measuring height in nodes."
      ],
      "note": "Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "editorialIndex": 0
    }
  ],
  "bt-balanced": [
    {
      "id": "source-isbalanced",
      "name": "Bottom-up height — propagate failure sentinel",
      "sourceName": "isBalanced",
      "start": 53,
      "end": 55,
      "time": "O(n+1)",
      "space": "O(h) recursion stack",
      "idea": "Avoid recomputing heights: a recursive helper returns the subtree height when balanced, or −1 when any descendant fails the balance rule.",
      "timeWhy": "Every visited node computes its children at most once; detecting failure short-circuits some subtrees, so worst case O(n).",
      "spaceWhy": "At most h active calls; each holds two heights. No height table or repeated scan.",
      "steps": [
        "Return height 0 for null.",
        "Compute left and right heights; propagate −1 immediately if either child is unbalanced.",
        "Reject if absolute height difference exceeds one.",
        "Otherwise return 1+max(left,right); wrapper tests for −1."
      ],
      "note": "Sentinel refers to returned height, not node data; node value −1 is ordinary. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "helpers": [
        {
          "name": "helper",
          "start": 29,
          "end": 51
        }
      ]
    }
  ],
  "bt-diameter": [
    {
      "id": "source-diameterofbinarytree",
      "name": "Bottom-up heights — longest crossing path",
      "sourceName": "diameterOfBinaryTree",
      "start": 44,
      "end": 50,
      "time": "O(n+1)",
      "space": "O(h) recursion stack",
      "idea": "Any longest tree path has a highest node. At that node the path length in edges is its left height plus right height.",
      "timeWhy": "Helper visits each node once, updates diameter and returns height in constant work; no repeated subtree-height computation.",
      "spaceWhy": "O(h) recursive frames and one shared integer diameter accumulator.",
      "steps": [
        "Start diameter=0.",
        "Compute each child subtree height in nodes.",
        "Update diameter with leftH+rightH, which counts edges crossing this node.",
        "Return 1+max(leftH,rightH) upward; wrapper returns accumulated diameter."
      ],
      "note": "Empty/single node diameter is zero; values are irrelevant. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "helpers": [
        {
          "name": "helper",
          "start": 29,
          "end": 42
        }
      ]
    }
  ],
  "bt-max-path-sum": [
    {
      "id": "source-maxpathsum",
      "name": "Bottom-up gains — allow one upward branch",
      "sourceName": "maxPathSum",
      "start": 44,
      "end": 51,
      "time": "O(n+1)",
      "space": "O(h) recursion stack",
      "idea": "A path through a node may use both positive downward gains, but a gain returned to its parent can use only one branch.",
      "timeWhy": "Every real node is visited once and performs constant max/add operations; null calls return zero.",
      "spaceWhy": "O(h) recursive frames and one shared best accumulator.",
      "steps": [
        "Initialize global best to INT_MIN so all-negative trees can still choose one node.",
        "Recursively obtain gains and replace negative child gains with zero.",
        "Update best with node value plus both retained gains.",
        "Return node value plus the larger retained gain to the parent."
      ],
      "note": "int arithmetic can overflow for valid values: three INT_MAX nodes have path sum 6,442,450,941. Empty tree source returns INT_MIN instead of the Arena NONE convention. Use 64-bit gains and empty guard. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "helpers": [
        {
          "name": "helper",
          "start": 29,
          "end": 42
        }
      ]
    }
  ],
  "bt-identical": [
    {
      "id": "source-issametree",
      "name": "Recursive paired structural comparison",
      "sourceName": "isSameTree",
      "start": 22,
      "end": 31,
      "time": "O(min(n,m)+1) visited pairs; O(n+m+1) upper bound",
      "space": "O(min(h₁,h₂)+1) paired recursion stack",
      "idea": "Tree equality requires matching null structure, equal values and identical corresponding left/right subtrees.",
      "timeWhy": "Each pair visits at most one node from each tree and two child pairs; mismatch can stop immediately. The number of matched non-null pairs is at most min(n,m).",
      "spaceWhy": "Only matching ancestor pairs are active, bounded by the smaller tree height plus base case.",
      "steps": [
        "If either pointer is null, return whether both are null.",
        "Compare the two node values.",
        "Recursively compare corresponding left children.",
        "Recursively compare corresponding right children, short-circuiting on any failure."
      ],
      "note": "Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "editorialIndex": 0
    }
  ],
  "bt-zigzag": [
    {
      "id": "source-zigzaglevelorder1",
      "name": "BFS — reverse alternating levels",
      "sourceName": "zigzagLevelOrder1",
      "start": 35,
      "end": 75,
      "time": "O(n+1)",
      "space": "O(w) queue + O(n) returned values",
      "idea": "Keep normal left-to-right queue order; reverse the completed level on right-to-left layers.",
      "timeWhy": "Each node is enqueued, dequeued and appended once. The sum of reversed level sizes is at most n; copying levels adds O(n) total.",
      "spaceWhy": "Queue/current level O(w); returned nested vector O(n).",
      "steps": [
        "Start with root and leftToRight=true.",
        "Process one queue-size snapshot, enqueuing left then right children.",
        "Reverse the collected values only for right-to-left levels.",
        "Append the level, flip direction and continue."
      ],
      "note": "The reversal affects output only; queue insertion order remains left then right. Empty input handled.",
      "editorialIndex": 0
    },
    {
      "id": "source-zigzaglevelorder",
      "name": "BFS — direct directional indexing",
      "sourceName": "zigzagLevelOrder",
      "start": 83,
      "end": 123,
      "time": "O(n+1)",
      "space": "O(w) queue + O(n) returned values",
      "idea": "Avoid reversing a level by assigning each dequeued value directly to its final direction-dependent index.",
      "timeWhy": "Each node contributes one queue insertion/removal and one indexed write. Allocating zero-initialized level buffers and copying them totals O(n).",
      "spaceWhy": "Queue and preallocated current-level vector each O(w), plus O(n) result.",
      "steps": [
        "Snapshot queue size and allocate a vector of that length.",
        "For i from zero, choose i for left-to-right or size−1−i for right-to-left.",
        "Write node value at the chosen index, enqueue left/right children normally.",
        "Append level and toggle direction."
      ],
      "note": "Same asymptotic cost as reverse-per-level; avoids explicit reversal but still initializes/copies level buffers. Empty input handled.",
      "editorialIndex": 1
    }
  ],
  "bt-boundary": [
    {
      "id": "source-solution",
      "name": "Boundary — side walks and recursive leaves",
      "sourceName": "Solution",
      "start": 32,
      "end": 109,
      "time": "O(n+1)",
      "space": "O(h) recursive leaf stack and right-boundary stack + O(n) output",
      "idea": "Separate the boundary into root (unless leaf), non-leaf left side, all leaves left-to-right, and non-leaf right side reversed.",
      "timeWhy": "Side walks each visit at most h positions and the recursive leaf walk visits every node once; reversing right boundary via stack costs O(h). Overall O(n).",
      "spaceWhy": "The recursive leaf walk uses O(h) frames; right-boundary stack holds at most h values; result contains at most n nodes.",
      "steps": [
        "Return empty for null, otherwise append root only if non-leaf.",
        "addLeft follows left child or fallback right, skipping leaves.",
        "addLeaf performs left-first recursive DFS, including a single-node root if it is a leaf.",
        "addRight follows right child or fallback left, skipping leaves; pop saved nodes to emit bottom-up."
      ],
      "note": "Full Solution class contains all five detected member operations. Starting side walks at root’s actual side child avoids duplicates; if root has one child, only that corresponding side is traversed. Duplicate data are valid. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "isLeaf",
          "start": 36,
          "end": 38
        },
        {
          "name": "addLeft",
          "start": 41,
          "end": 53
        },
        {
          "name": "addLeaf",
          "start": 56,
          "end": 68
        },
        {
          "name": "addRight",
          "start": 71,
          "end": 90
        },
        {
          "name": "boundaryTraversal",
          "start": 92,
          "end": 108
        }
      ]
    }
  ],
  "bt-vertical-order": [
    {
      "id": "source-verticaltraversal",
      "name": "DFS — ordered columns and sort row/value pairs",
      "sourceName": "verticalTraversal",
      "start": 52,
      "end": 81,
      "time": "O(n log(c+1)+Σ mⱼ log(mⱼ+1)) ⊆ O(n log(n+1)+1)",
      "space": "O(n) column pairs and result + O(h) recursion",
      "idea": "Assign each node (row,column); group by column in a sorted map, then sort each column by row and value to enforce tie rules.",
      "timeWhy": "Each of n nodes is inserted into a map with c distinct columns at O(log(c+1)), and each column j with mⱼ entries is sorted. Summed column sort work is bounded by O(n log(n+1)); output has n values.",
      "spaceWhy": "Map holds one row/value pair per node, result holds n values, and DFS uses h frames. Sorting a column uses a typical logarithmic stack.",
      "steps": [
        "From root at (0,0), recursively collect (row,value) in mapp[col].",
        "For left child use row+1,col−1; for right use row+1,col+1.",
        "Iterate columns in map key order and sort each vector lexicographically by row then value.",
        "Extract values in that order into each result column."
      ],
      "note": "Source uses map of vectors, not the authored nested multiset method or one global tuple sort. Equal row/column values are ordered numerically; duplicates remain. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "helpers": [
        {
          "name": "helper",
          "start": 27,
          "end": 39
        }
      ]
    }
  ],
  "bt-top-view": [
    {
      "id": "source-topview",
      "name": "BFS — first arrival per column",
      "sourceName": "topView",
      "start": 28,
      "end": 65,
      "time": "O(n log(c+1)+1)",
      "space": "O(c) ordered map + O(w) queue + O(c) output",
      "idea": "Breadth-first order visits shallower nodes before deeper nodes; first occurrence of a horizontal distance is visible from above.",
      "timeWhy": "Each node is dequeued once and checks an ordered-map key, O(log(c+1)) for c distinct columns; output iterates c sorted keys.",
      "spaceWhy": "Map stores one value per horizontal column; queue holds O(w) nodes and coordinates. Output contains c values.",
      "steps": [
        "Return empty on null; enqueue root at column zero.",
        "Pop a node and store its value only if its column has not appeared.",
        "Queue left child at column−1 then right at column+1.",
        "Emit ordered-map values from leftmost to rightmost column."
      ],
      "note": "Equal-depth collisions choose the earlier left-to-right BFS arrival. This is not vertical traversal’s row/value sort; negative data and duplicate values are valid.",
      "editorialIndex": 1
    }
  ],
  "bt-bottom-view": [
    {
      "id": "source-bottomview",
      "name": "BFS — overwrite each column",
      "sourceName": "bottomView",
      "start": 28,
      "end": 65,
      "time": "O(n log(c+1)+1)",
      "space": "O(c) ordered map + O(w) queue + O(c) output",
      "idea": "Each later BFS arrival is deeper or an equal-depth later node, so overwriting a column retains the bottom-view representative.",
      "timeWhy": "Each real node contributes one ordered-map update and constant queue work; map size is c distinct columns. Output scans sorted keys.",
      "spaceWhy": "At most c map entries, O(w) queue pairs and c returned values.",
      "steps": [
        "Enqueue non-null root at column zero.",
        "Pop and overwrite map[column] with node value.",
        "Enqueue left and right with columns −1 and +1 respectively.",
        "After BFS return map values in column order."
      ],
      "note": "Equal-depth ties deliberately choose the later left-to-right BFS arrival (e.g. center nodes 5 then 6 yield 6). Not a numeric-value tie rule.",
      "editorialIndex": 1
    }
  ],
  "bt-right-view": [
    {
      "id": "source-rightsideviewdfs",
      "name": "Right-first DFS — first node at each depth",
      "sourceName": "rightSideViewDFS",
      "start": 45,
      "end": 52,
      "time": "O(n+1)",
      "space": "O(h) recursion stack + O(h) output",
      "idea": "Visit the rightmost candidate first at every depth, so record only the first visit to a new level.",
      "timeWhy": "Each non-null node and its null children are visited once, with a constant depth comparison and occasional append.",
      "spaceWhy": "Recursive stack at most h; right view has one value per occupied depth.",
      "steps": [
        "Start helper at depth zero and empty result.",
        "If root is null, return.",
        "Append value when depth equals answer size.",
        "Traverse right subtree first, then left, at depth+1."
      ],
      "note": "A deeper node in the left subtree can be visible if no right-side node exists at that level. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 32,
          "end": 43
        }
      ]
    },
    {
      "id": "source-rightsideviewbfs",
      "name": "BFS — last node of each level",
      "sourceName": "rightSideViewBFS",
      "start": 66,
      "end": 98,
      "time": "O(n+1)",
      "space": "O(w) queue + O(h) output",
      "idea": "Normal left-to-right BFS makes the last node in each level the right-view representative.",
      "timeWhy": "Each of n nodes is enqueued and removed once; the level snapshot marks the final position in O(1).",
      "spaceWhy": "Queue holds O(w) nodes; one result value per level (O(h)).",
      "steps": [
        "If root is null return empty.",
        "Enqueue root and snapshot queue size each level.",
        "Pop exactly that many nodes, saving the last popped value, and enqueue children left then right.",
        "Repeat for the next level."
      ],
      "note": "Handles deep chains using an explicit queue; does not simply follow the root’s right pointers.",
      "editorialIndex": 1
    }
  ],
  "bt-symmetric": [
    {
      "id": "source-issymmetric",
      "name": "Recursive mirror comparison",
      "sourceName": "isSymmetric",
      "start": 39,
      "end": 45,
      "time": "O(n+1)",
      "space": "O(h) recursion stack",
      "idea": "Compare opposite children across the central axis; equal values alone are insufficient if the reflected link structure disagrees.",
      "timeWhy": "Each corresponding pair consumes two nodes and recurses on opposite child pairs, at most O(n) comparisons, with short-circuit failures.",
      "spaceWhy": "At most h paired recursive frames and constant work in each.",
      "steps": [
        "Return true for null root.",
        "Compare root’s left and right children; when either is null require both null.",
        "Require equal node data.",
        "Compare left of first with right of second and right of first with left of second."
      ],
      "note": "Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 28,
          "end": 37
        }
      ]
    }
  ],
  "bt-root-leaf-paths": [
    {
      "id": "source-paths",
      "name": "Recursive DFS — backtrack one active path",
      "sourceName": "Paths",
      "start": 56,
      "end": 64,
      "time": "O(n+L+1), L total values across leaf paths",
      "space": "O(h) recursion and active path + O(L) returned paths",
      "idea": "Maintain a single active root-to-current path. Copy it only at leaves, then undo the append after exploring children.",
      "timeWhy": "Each node contributes one append/pop and constant work; copying paths at leaves costs exactly O(L) values in total. L can be much larger than n.",
      "spaceWhy": "Active path and recursion each hold at most h entries. Result explicitly materializes all L path values.",
      "steps": [
        "Initialize empty current path and result.",
        "Push the node value upon entering a non-null node.",
        "When both children are absent copy the current path into result; recurse left then right.",
        "Pop on return to restore path for siblings."
      ],
      "note": "Paths are emitted in left-to-right leaf order. Empty tree has no paths. Source returns all paths rather than streaming them; Arena input is limited to 601 tokens.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 32,
          "end": 54
        }
      ]
    }
  ],
  "bt-lca": [
    {
      "id": "source-lowestcommonancestor",
      "name": "Recursive split-point — pointer identity",
      "sourceName": "lowestCommonAncestor",
      "start": 30,
      "end": 47,
      "time": "O(n+1)",
      "space": "O(h) recursion stack",
      "idea": "If both target pointers are in different child subtrees, the current node is their lowest common ancestor; if one pointer is the root, it is the ancestor of the other when both exist.",
      "timeWhy": "Each node is visited at most once; reaching a target stops exploring that subtree. Worst case scans n nodes.",
      "spaceWhy": "Depth-first recursive call stack O(h); no extra parent map.",
      "steps": [
        "Return root when null or equal to either target pointer.",
        "Recursively search left and right subtrees.",
        "If both results are non-null return current root.",
        "Otherwise propagate the non-null result (or null)."
      ],
      "note": "Correct only when both targets are valid nodes in the tree. With one missing pointer it returns the other target, rather than NONE. Target identity is a pointer, not data equality; duplicate values are fine when pointers are valid. Arena resolves zero-based compact BFS node ordinals and validates both. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency."
    }
  ],
  "bt-max-width": [
    {
      "id": "source-maxwidth",
      "name": "BFS — normalized complete-tree positions",
      "sourceName": "maxWidth",
      "start": 33,
      "end": 75,
      "time": "O(n+1)",
      "space": "O(w) queue of node/position pairs",
      "idea": "Use conceptual heap positions so the width includes holes between extreme nodes at each level. Normalize every level against its first index before generating child positions.",
      "timeWhy": "Each real node is queued and removed exactly once; coordinate arithmetic and width update are constant. Null slots are never enqueued.",
      "spaceWhy": "Only actual nodes are in the queue, with one long long position per node; w is maximum actual level width, distinct from gap-inclusive answer.",
      "steps": [
        "Return zero for null and enqueue root at index zero.",
        "At each level subtract the first position from each visited index.",
        "Track first and last normalized positions; enqueue children at 2i+1 and 2i+2.",
        "Update maxi to max(maxi,last−first+1) and repeat."
      ],
      "note": "Normalization keeps signed 64-bit positions safe under the height≤60 contract, but source casts maxi to int on return. Two extreme branches at depth 32 yield width 2³² despite only 65 nodes; narrowing is not portable and loses the answer. The reference returns a wide width; no null-expansion allocation."
    }
  ],
  "bt-children-sum": [
    {
      "id": "source-issumproperty",
      "name": "Recursive local sum check",
      "sourceName": "isSumProperty",
      "start": 34,
      "end": 54,
      "time": "O(n+1)",
      "space": "O(h) recursion stack",
      "idea": "Every non-leaf must equal the sum of present immediate children, treating a missing child as zero. Leaves satisfy the rule automatically.",
      "timeWhy": "Visit every node at most once and compare constant-time child values; short-circuit when any equality fails.",
      "spaceWhy": "Only two child values per recursive frame on a path of height h.",
      "steps": [
        "Return true for null or a leaf.",
        "Read left and right child values, defaulting absent children to zero.",
        "Compare parent against their sum.",
        "If equal recursively validate both children, otherwise return false."
      ],
      "note": "The source adds two int values before comparison; valid signed extrema can overflow (e.g. root 0 with two INT_MAX children). Reference uses wide arithmetic and iterative scan. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency."
    }
  ],
  "bt-convert-children-sum": [
    {
      "id": "source-changetree",
      "name": "Two-phase recursive increment-only conversion",
      "sourceName": "changeTree",
      "start": 39,
      "end": 79,
      "time": "O(n+1)",
      "space": "O(h) recursion stack",
      "idea": "On entry ensure the parent does not exceed the child sum or raise each present child to the parent value; after recursively converting children, recompute the internal parent from their final sum.",
      "timeWhy": "Each node performs a fixed amount of work before and after its two recursive calls. No repeated traversal for each ancestor.",
      "spaceWhy": "O(h) recursive frames and constant scalars; modifies existing nodes in place. Driver inorder display is a related utility, not part of conversion.",
      "steps": [
        "Sum current child values with missing links contributing zero.",
        "If sum≥parent, raise parent to sum; otherwise set each present child to parent value.",
        "Recursively convert both child subtrees.",
        "On return sum final child values and assign it to non-leaf parent; do not overwrite leaf with zero."
      ],
      "note": "Requires nonnegative values for increment-only semantics. Mutates node data; shape is preserved. int fields and sums cannot represent valid results: [INT_MAX,0,0] becomes parent 4,294,967,294 in the practice reference. Driver inorder is a separate printing utility. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "relatedUtilities": [
        {
          "name": "inorder",
          "start": 82,
          "end": 90
        }
      ]
    }
  ],
  "bt-distance-k": [
    {
      "id": "source-distancek",
      "name": "Parent map + ordered BFS from target",
      "sourceName": "distanceK",
      "start": 55,
      "end": 122,
      "time": "O(n+1) expected; O(n²+1) worst hash work",
      "space": "O(n) parent/visited maps and queue + O(h) parent DFS + O(n) output",
      "idea": "Convert the node-link tree into an implicit undirected graph by recording parent pointers. BFS layers from the target correspond to exact edge distances.",
      "timeWhy": "Parent DFS visits n nodes, then BFS visits each reachable node at most once and tests up to three neighbors. Hash lookups expected O(1), worst case O(n) per lookup under collisions.",
      "spaceWhy": "Parent and visited maps have O(n) keys, queue at most n nodes, parent DFS O(h) frames, result up to n values.",
      "steps": [
        "Record every child→parent link with makeParent.",
        "Initialize queue at the target and mark it visited by pointer.",
        "Expand one complete layer at a time in left,right,parent order until distance k.",
        "Drain the remaining queue to return values at exact distance k."
      ],
      "note": "Target must be a valid non-null node when root exists; a null target is later dereferenced. Source does not validate target membership or k. Arena resolves target by compact BFS node ordinal, not value, and handles invalid targets. Duplicate values are safe with valid pointers. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "helpers": [
        {
          "name": "makeParent",
          "start": 40,
          "end": 53
        }
      ]
    }
  ],
  "bt-spread-time": [
    {
      "id": "source-amountoftime",
      "name": "Parent map + multi-direction BFS",
      "sourceName": "amountOfTime",
      "start": 61,
      "end": 120,
      "time": "O(n+1) expected; O(n²+1) worst hash work",
      "space": "O(n) maps and queue + O(h) parent DFS",
      "idea": "Model spreading as unweighted graph distance from the start node. Every BFS layer that discovers a new node adds one time unit.",
      "timeWhy": "Recursive parent mapping visits all n nodes; BFS enqueues at most n nodes and checks three neighbors per node. Hash operations expected constant, worst linear in number of keys.",
      "spaceWhy": "Parent and visited maps hold O(n) entries, queue O(n), recursive parent mapping depth h.",
      "steps": [
        "Build child→parent map and locate a node matching start value in makeParent.",
        "Enqueue the located node and mark it visited.",
        "For each layer visit unseen left, right and parent neighbors; record whether any new node was reached.",
        "Increment time only if new nodes were reached, avoiding an extra unit after the final layer."
      ],
      "note": "The source start argument is a data value, and DFS overwrites startNode on each match (last preorder match). Arena instead uses a zero-based BFS node ordinal, including duplicates. If no matching value or tree is empty, startNode stays null and is dereferenced. Reference validates ordinal and returns −1 if absent. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "helpers": [
        {
          "name": "makeParent",
          "start": 40,
          "end": 59
        }
      ]
    }
  ],
  "bt-complete-count": [
    {
      "id": "source-countnodes",
      "name": "Complete-tree shortcut — equal extreme heights",
      "sourceName": "countNodes",
      "start": 57,
      "end": 70,
      "time": "O(log²(n+1)+1) on complete trees",
      "space": "O(log(n+1)) recursion stack",
      "idea": "For a complete subtree, equal leftmost and rightmost heights prove it is perfect, so compute size as 2^height−1 without visiting its nodes.",
      "timeWhy": "Height helpers walk two chains of length O(log n). At each incomplete subtree, at least one child is perfect, so only one incomplete branch recurses to the next depth; sum of decreasing heights is O(log² n).",
      "spaceWhy": "Complete-tree height is O(log n), limiting recursion frames. Each frame has scalar heights; no queue.",
      "steps": [
        "Return zero for null.",
        "Compute leftmost and rightmost node heights.",
        "If equal, return (1<<height)−1.",
        "Otherwise return 1+count(left)+count(right), recursively exploiting perfect subtrees."
      ],
      "note": "Completeness is essential; arbitrary sparse trees can have equal extreme heights but missing interior nodes. Under current token bounds the complete-tree height is small and shift fits int; much larger heights require a wide safe shift. Input construction is a separate O(n) cost.",
      "editorialIndex": 1,
      "helpers": [
        {
          "name": "leftHeight",
          "start": 32,
          "end": 42
        },
        {
          "name": "rightHeight",
          "start": 45,
          "end": 55
        }
      ]
    }
  ],
  "bt-build-pre-in": [
    {
      "id": "source-buildtree",
      "name": "Preorder + inorder — indexed recursive ranges",
      "sourceName": "buildTree",
      "start": 72,
      "end": 90,
      "time": "O(n+1) expected; O(n²+1) worst hash work",
      "space": "O(n) index map + O(h) recursion + O(n) allocated output nodes",
      "idea": "Unique inorder positions split each subtree into a left segment and right segment; the preorder/postorder root position identifies which value to allocate next.",
      "timeWhy": "Build an n-key unordered_map in expected O(n) time, then allocate each node once and do one root-position lookup per node. Collisions can make total hash work O(n²).",
      "spaceWhy": "Map stores n value→index pairs; O(h) active recursive range frames; new tree contains n raw allocated nodes.",
      "steps": [
        "Build inorder value-index map.",
        "Return null for an empty range. Use the first preorder position as root.",
        "Split inorder at root index. Left preorder range starts just after root and contains exactly inRoot−inStart values; remaining values form the right range.",
        "Recursively construct and attach the left and right subtree, then return root."
      ],
      "note": "Requires distinct values, matching lengths, consistent traversals; operator[] silently inserts missing keys, so malformed inputs are not validated. Allocated Node objects require ownership/cleanup by caller. Source printer is related utility and does not return canonical compact BFS structure. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "helpers": [
        {
          "name": "helper",
          "start": 33,
          "end": 70
        }
      ],
      "relatedUtilities": [
        {
          "name": "inorderTraversal",
          "start": 93,
          "end": 101
        }
      ]
    }
  ],
  "bt-build-in-post": [
    {
      "id": "source-buildtree",
      "name": "Inorder + postorder — indexed recursive ranges",
      "sourceName": "buildTree",
      "start": 63,
      "end": 80,
      "time": "O(n+1) expected; O(n²+1) worst hash work",
      "space": "O(n) index map + O(h) recursion + O(n) allocated output nodes",
      "idea": "Unique inorder positions split each subtree into a left segment and right segment; the preorder/postorder root position identifies which value to allocate next.",
      "timeWhy": "Build an n-key unordered_map in expected O(n) time, then allocate each node once and do one root-position lookup per node. Collisions can make total hash work O(n²).",
      "spaceWhy": "Map stores n value→index pairs; O(h) active recursive range frames; new tree contains n raw allocated nodes.",
      "steps": [
        "Build inorder value-index map.",
        "Return null for an empty range. Use postStart (right endpoint of the postorder range) as root.",
        "Split inorder at root index. Compute numsRight=inEnd−inRoot. Left range has right endpoint postStart−numsRight−1; right range runs backwards from postStart−1 down to postStart−numsRight.",
        "Recursively construct and attach the left and right subtree, then return root."
      ],
      "note": "Requires distinct values, matching lengths, consistent traversals; operator[] silently inserts missing keys, so malformed inputs are not validated. Allocated Node objects require ownership/cleanup by caller. Source printer is related utility and does not return canonical compact BFS structure. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "helpers": [
        {
          "name": "helper",
          "start": 27,
          "end": 61
        }
      ],
      "relatedUtilities": [
        {
          "name": "preorderTraversal",
          "start": 82,
          "end": 91
        }
      ]
    }
  ],
  "bt-dfs-codec": [
    {
      "id": "source-codec",
      "name": "Recursive preorder codec — explicit null tokens",
      "sourceName": "Codec",
      "start": 32,
      "end": 83,
      "time": "O(B+1) encode/decode, B serialized character count",
      "space": "O(h) call stack + O(B) serialized/input buffers + O(n) decoded nodes",
      "idea": "Preorder with a null marker for every absent child uniquely preserves structure independently of node values. Decode consumes one token per child slot.",
      "timeWhy": "Exactly n numeric and n+1 null tokens are written/read. With signed 32-bit values token length is bounded, so B=Θ(n+1); amortized string growth and token conversion are linear.",
      "spaceWhy": "Recursive call stack O(h); encode stores O(B) output. Decode copies by-value data and stringstream buffer, then allocates n raw nodes.",
      "steps": [
        "serializeHelper writes # and a space for nullptr; otherwise writes data then recursively encodes left and right.",
        "serialize initializes an empty string and returns it after helper traversal.",
        "deserialize wraps the string in a stream; helper reads one token, maps # to null or allocates a value node via stoi.",
        "Decode both child slots recursively and return the root."
      ],
      "note": "Trailing spaces are formatting, not extra nodes. Valid own serialized strings round-trip including −1; malformed or incomplete strings may throw or fail, and raw allocated nodes require caller ownership. Arena adds explicit compact BFS verification and uses iterative frames for deep trees. Related preorder printer is not part of the codec.",
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "serializeHelper",
          "start": 37,
          "end": 48
        },
        {
          "name": "serialize",
          "start": 50,
          "end": 57
        },
        {
          "name": "deserializeHelper",
          "start": 61,
          "end": 75
        },
        {
          "name": "deserialize",
          "start": 77,
          "end": 82
        }
      ],
      "relatedUtilities": [
        {
          "name": "preorder",
          "start": 86,
          "end": 95
        }
      ]
    }
  ],
  "bt-bfs-codec": [
    {
      "id": "source-codec",
      "name": "BFS codec — comma-delimited child slots",
      "sourceName": "Codec",
      "start": 30,
      "end": 117,
      "time": "O(B+1) encode/decode, B serialized character count",
      "space": "O(w) queue + O(B) buffers + O(n) decoded nodes",
      "idea": "Level-order tokens record every real node plus explicit null child slots. A queue of real decoded parents associates each next pair of tokens with its left/right links.",
      "timeWhy": "For nonempty tree, encoding visits n real and n+1 null queue entries; decoding consumes one root token and two child tokens for each node. Fixed-width decimal conversion and amortized appends are linear in B.",
      "spaceWhy": "Queue holds O(w) actual nodes or child slots (adjacent levels). Decode takes data by value and builds a stringstream copy O(B), allocating n output nodes.",
      "steps": [
        "If encoding null, return empty string; otherwise enqueue root.",
        "Pop each pointer; append #, for null or value plus comma for real node and enqueue both children.",
        "Decode nonempty string by reading the first numeric token as root; enqueue real root.",
        "For each queued parent read two comma-separated tokens, create and enqueue a child only for numeric tokens."
      ],
      "note": "Original wire format differs from Arena: comma-separated tokens with trailing comma and empty string for null, rather than space-separated tokens with # for null. Decoder assumes its own valid format and never checks every token read or trailing input; malformed strings are not supported. Raw allocated nodes require caller ownership. Related levelOrder printer is not part of the codec.",
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "serialize",
          "start": 34,
          "end": 62
        },
        {
          "name": "deserialize",
          "start": 65,
          "end": 116
        }
      ],
      "relatedUtilities": [
        {
          "name": "levelOrder",
          "start": 120,
          "end": 141
        }
      ]
    }
  ],
  "bt-morris-inorder": [
    {
      "id": "source-inordertraversal",
      "name": "Morris inorder — temporary predecessor threads",
      "sourceName": "inorderTraversal",
      "start": 44,
      "end": 86,
      "time": "O(n+1)",
      "space": "O(1) traversal workspace + O(n) output",
      "idea": "Use the null right link of the inorder predecessor in the left subtree as a temporary return address, replacing the recursion stack.",
      "timeWhy": "Every real node is visited a constant number of times; predecessor right-spine edges are followed at most twice (thread creation/removal), so total O(n) even with nested while.",
      "spaceWhy": "Only curr and prev pointers plus traversal result. Thread links use existing nodes rather than allocating a stack.",
      "steps": [
        "Set curr=root; if no left child append current and move right.",
        "Otherwise locate the rightmost node of its left subtree, stopping at a thread to curr.",
        "On first encounter link predecessor to current and descend left without emitting.",
        "On second encounter unlink predecessor→curr. Visit current only after removing an existing thread. Move right and continue."
      ],
      "note": "Temporarily modifies right links, restoring the original tree on normal completion. Requires an acyclic tree and exclusive access during traversal; source does not guard against exceptional interruption during output allocation. Arena additionally checks the final restored BFS encoding.",
      "editorialIndex": 1
    }
  ],
  "bt-morris-preorder": [
    {
      "id": "source-preordertraversal",
      "name": "Morris preorder — emit on first encounter",
      "sourceName": "preorderTraversal",
      "start": 46,
      "end": 88,
      "time": "O(n+1)",
      "space": "O(1) traversal workspace + O(n) output",
      "idea": "Use the null right link of the inorder predecessor in the left subtree as a temporary return address, replacing the recursion stack.",
      "timeWhy": "Every real node is visited a constant number of times; predecessor right-spine edges are followed at most twice (thread creation/removal), so total O(n) even with nested while.",
      "spaceWhy": "Only curr and prev pointers plus traversal result. Thread links use existing nodes rather than allocating a stack.",
      "steps": [
        "Set curr=root; if no left child append current and move right.",
        "Otherwise locate the rightmost node of its left subtree, stopping at a thread to curr.",
        "On first encounter append current, link predecessor to current and descend left.",
        "On second encounter unlink predecessor→curr. Do not emit current again. Move right and continue."
      ],
      "note": "Temporarily modifies right links, restoring the original tree on normal completion. Requires an acyclic tree and exclusive access during traversal; source does not guard against exceptional interruption during output allocation. Arena additionally checks the final restored BFS encoding.",
      "editorialIndex": 1
    }
  ],
  "bt-flatten": [
    {
      "id": "source-flattenrecursive",
      "name": "Reverse preorder — previous-node pointer",
      "sourceName": "flattenRecursive",
      "start": 44,
      "end": 49,
      "time": "O(n+1)",
      "space": "O(h) recursion stack",
      "idea": "Process nodes in reverse preorder (right, left, root). Prepend each processed node to the already flattened suffix.",
      "timeWhy": "Each node receives exactly one helper call plus constant link assignments; null calls return immediately.",
      "spaceWhy": "The call stack holds up to h frames. The shared prev pointer is constant storage, not a separate list.",
      "steps": [
        "Initialize prev=nullptr for each invocation.",
        "Recursively process right then left child before moving current node’s links.",
        "Set root.right to prev and clear root.left.",
        "Update prev=root; at end original root heads the preorder right chain."
      ],
      "note": "Permanently rewires input tree, unlike Morris traversal which restores links. All nodes are reused. Source uses recursive C++ calls; deep skewed trees may exceed the native call stack. The height-unrestricted Arena reference avoids that dependency.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 30,
          "end": 42
        }
      ],
      "relatedUtilities": [
        {
          "name": "printFlattened",
          "start": 103,
          "end": 113
        }
      ]
    },
    {
      "id": "source-flattenmorris",
      "name": "Morris-style splice — reuse right chain",
      "sourceName": "flattenMorris",
      "start": 65,
      "end": 100,
      "time": "O(n+1)",
      "space": "O(1) restructuring workspace",
      "idea": "For a node with left subtree, move its existing right subtree to the rightmost node of the left subtree, then promote the left subtree to the right link. This preserves preorder order.",
      "timeWhy": "Each current node advances once. Rightmost searches traverse original right-spine edges of left subtrees; these edges are disjoint across splice searches, and newly spliced right links do not need to be followed in a later predecessor search. Thus O(n) amortized.",
      "spaceWhy": "Only curr/pre pointers. No new nodes or explicit stack; returned structure is the original nodes with rewired links. Driver printer is separate.",
      "steps": [
        "Set curr=root.",
        "If curr has a left child, locate the rightmost node of that left subtree.",
        "Attach the old right subtree to predecessor.right, promote curr.left to curr.right and clear curr.left.",
        "Advance curr along its right link until null."
      ],
      "note": "Permanently mutates tree to a right-linked preorder chain with every left pointer null; unlike Morris inorder/preorder, no restoration is intended. Requires an ordinary acyclic tree. Arena prints the flattened order, but original operation itself returns void.",
      "editorialIndex": 1,
      "relatedUtilities": [
        {
          "name": "printFlattened",
          "start": 103,
          "end": 113
        }
      ]
    }
  ],
  "bst-search": [
    {
      "id": "source-findmin",
      "name": "Related original function — Follow left spine — minimum",
      "sourceName": "findMin",
      "start": 45,
      "end": 51,
      "time": "O(h+1)",
      "space": "O(1) auxiliary workspace",
      "idea": "In a strict BST, each left descendant moves toward the minimum key. Once that child is absent, the current node is the extreme.",
      "timeWhy": "At most h real nodes along one root-to-leaf path; early stop may use fewer comparisons. h is logarithmic only when height is bounded, not for every BST.",
      "spaceWhy": "The root variable is a local pointer copy updated along a single path; no allocation or recursion.",
      "steps": [
        "Start at the root of a nonempty BST.",
        "Follow left links while the child exists.",
        "Return the final node value; do not change the tree."
      ],
      "note": "The pinned search file is byte-for-byte identical to MinMaxInBST.cpp and has no search-by-key function. This is an extrema traversal, not a search solution. The two actual search approaches remain authored reference options. Empty root is not safe: the loop checks for null but the return dereferences it. Valid INT_MIN/INT_MAX keys work by direct comparisons; the Arena reference handles empty trees explicitly.",
      "relatedOnly": true
    },
    {
      "id": "source-findmax",
      "name": "Related original function — Follow right spine — maximum",
      "sourceName": "findMax",
      "start": 27,
      "end": 33,
      "time": "O(h+1)",
      "space": "O(1) auxiliary workspace",
      "idea": "In a strict BST, each right descendant moves toward the maximum key. Once that child is absent, the current node is the extreme.",
      "timeWhy": "At most h real nodes along one root-to-leaf path; early stop may use fewer comparisons. h is logarithmic only when height is bounded, not for every BST.",
      "spaceWhy": "The root variable is a local pointer copy updated along a single path; no allocation or recursion.",
      "steps": [
        "Start at the root of a nonempty BST.",
        "Follow right links while the child exists.",
        "Return the final node value; do not change the tree."
      ],
      "note": "The pinned search file is byte-for-byte identical to MinMaxInBST.cpp and has no search-by-key function. This is an extrema traversal, not a search solution. The two actual search approaches remain authored reference options. Empty root is not safe: the loop checks for null but the return dereferences it. Valid INT_MIN/INT_MAX keys work by direct comparisons; the Arena reference handles empty trees explicitly.",
      "relatedOnly": true
    }
  ],
  "bst-min-max": [
    {
      "id": "source-findmin",
      "name": "Follow left spine — minimum",
      "sourceName": "findMin",
      "start": 45,
      "end": 51,
      "time": "O(h+1)",
      "space": "O(1) auxiliary workspace",
      "idea": "In a strict BST, each left descendant moves toward the minimum key. Once that child is absent, the current node is the extreme.",
      "timeWhy": "At most h real nodes along one root-to-leaf path; early stop may use fewer comparisons. h is logarithmic only when height is bounded, not for every BST.",
      "spaceWhy": "The root variable is a local pointer copy updated along a single path; no allocation or recursion.",
      "steps": [
        "Start at the root of a nonempty BST.",
        "Follow left links while the child exists.",
        "Return the final node value; do not change the tree."
      ],
      "note": "The source functions each return one extreme; the practice reference returns both. Empty root is not safe: the loop checks for null but the return dereferences it. Valid INT_MIN/INT_MAX keys work by direct comparisons; the Arena reference handles empty trees explicitly."
    },
    {
      "id": "source-findmax",
      "name": "Follow right spine — maximum",
      "sourceName": "findMax",
      "start": 27,
      "end": 33,
      "time": "O(h+1)",
      "space": "O(1) auxiliary workspace",
      "idea": "In a strict BST, each right descendant moves toward the maximum key. Once that child is absent, the current node is the extreme.",
      "timeWhy": "At most h real nodes along one root-to-leaf path; early stop may use fewer comparisons. h is logarithmic only when height is bounded, not for every BST.",
      "spaceWhy": "The root variable is a local pointer copy updated along a single path; no allocation or recursion.",
      "steps": [
        "Start at the root of a nonempty BST.",
        "Follow right links while the child exists.",
        "Return the final node value; do not change the tree."
      ],
      "note": "The source functions each return one extreme; the practice reference returns both. Empty root is not safe: the loop checks for null but the return dereferences it. Valid INT_MIN/INT_MAX keys work by direct comparisons; the Arena reference handles empty trees explicitly."
    }
  ],
  "bst-floor": [
    {
      "id": "source-findmaxfork",
      "name": "Floor — keep largest key ≤ target",
      "sourceName": "findMaxFork",
      "start": 33,
      "end": 57,
      "time": "O(h+1)",
      "space": "O(1) auxiliary workspace",
      "idea": "Track the best admissible candidate; BST ordering rules out one whole subtree at every step. Search the other side only when it can improve the candidate.",
      "timeWhy": "Each loop advances to exactly one child and stops at an exact match or null. Worst case h comparisons, including skewed trees.",
      "spaceWhy": "Only an int candidate and a local cursor survive between iterations, with constant auxiliary space.",
      "steps": [
        "Initialize the candidate to −1.",
        "Return immediately if current key equals target.",
        "If current key is smaller than target, record it and move right toward a tighter candidate.",
        "Otherwise move left without changing the candidate. Return the candidate after reaching null."
      ],
      "note": "The source uses −1 both for an absent answer and for a legitimate key −1; Arena uses NONE for absence. Keep the independent reference available. Empty trees return the same ambiguous sentinel."
    }
  ],
  "bst-ceil": [
    {
      "id": "source-findceil",
      "name": "Ceiling — keep smallest key ≥ target",
      "sourceName": "findCeil",
      "start": 33,
      "end": 57,
      "time": "O(h+1)",
      "space": "O(1) auxiliary workspace",
      "idea": "Track the best admissible candidate; BST ordering rules out one whole subtree at every step. Search the other side only when it can improve the candidate.",
      "timeWhy": "Each loop advances to exactly one child and stops at an exact match or null. Worst case h comparisons, including skewed trees.",
      "spaceWhy": "Only an int candidate and a local cursor survive between iterations, with constant auxiliary space.",
      "steps": [
        "Initialize the candidate to −1.",
        "Return immediately if current key equals target.",
        "If current key is larger than target, record it and move left toward a tighter candidate.",
        "Otherwise move right without changing the candidate. Return the candidate after reaching null."
      ],
      "note": "The source uses −1 both for an absent answer and for a legitimate key −1; Arena uses NONE for absence. Keep the independent reference available. Empty trees return the same ambiguous sentinel."
    }
  ],
  "bst-insert": [
    {
      "id": "source-insertintobst",
      "name": "Iterative insertion — attach at first missing child",
      "sourceName": "insertIntoBST",
      "start": 30,
      "end": 66,
      "time": "O(h+1)",
      "space": "O(1) auxiliary workspace + one allocated node",
      "idea": "Use comparisons to locate a leaf slot. New keys are placed without changing the existing relative order of nodes.",
      "timeWhy": "The loop follows at most h links before allocating exactly one node; no rebalancing or full traversal.",
      "spaceWhy": "A local cursor and value occupy constant workspace. One new heap Node is the output allocation; the caller owns it. The related inorder printer has its own recursion cost.",
      "steps": [
        "For empty root allocate and return a new node.",
        "For val ≤ current data follow left, otherwise follow right.",
        "If that chosen child is missing, allocate a node there and stop.",
        "Return the original root pointer for nonempty input."
      ],
      "note": "Source inserts equal keys on the left (val <= curr->data). Arena requires a strict BST and makes duplicate insertions no-ops. For [8,4,12], inserting 4 creates [8,4,12,4] in source, violating the strict rule. Mutates tree; caller must capture the returned root and manage raw allocations. Related inorder printer is not canonical BFS output.",
      "relatedUtilities": [
        {
          "name": "inorder",
          "start": 69,
          "end": 77
        }
      ]
    }
  ],
  "bst-delete": [
    {
      "id": "source-deletenode",
      "name": "Recursive deletion — replace by inorder successor",
      "sourceName": "deleteNode",
      "start": 50,
      "end": 92,
      "time": "O(h+1)",
      "space": "O(h+1) recursion stack",
      "idea": "Search for the key; if found, remove a leaf/one-child node by returning its surviving link. For two children, replace its key by the smallest value in the right subtree, then remove that successor.",
      "timeWhy": "The search path plus successor walk and repeated descent from the right child total O(h): successor path is traversed at most twice. Each recursion frame does constant additional work.",
      "spaceWhy": "At most h nested call frames, plus scalar temporary and successor pointers. Deletes one raw node when present; no new tree node allocation.",
      "steps": [
        "Return null on a missing subtree and recurse left/right according to key.",
        "When the key matches, if right child missing delete current and return left; similarly for missing left.",
        "Otherwise findMin on the nonempty right subtree and copy its value into current.",
        "Recursively delete that successor from the right subtree; return the updated root."
      ],
      "note": "Requires a strict BST for unambiguous deletion and raw nodes compatible with delete. The caller must adopt the returned root and cannot use pointers to the freed node. Two-child deletion changes the current node value while freeing a different node (successor). Missing key does nothing. A skewed BST can have h=n; recursive calls can exhaust the native call stack. The independent practice reference avoids native recursion at the full input bound. Related inorder is only a printer.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "findMin",
          "start": 41,
          "end": 47
        }
      ],
      "relatedUtilities": [
        {
          "name": "inorder",
          "start": 95,
          "end": 103
        }
      ]
    }
  ],
  "bst-kth-smallest": [
    {
      "id": "source-kthsmallestrecursive",
      "name": "Recursive inorder — decrement shared rank",
      "sourceName": "kthSmallestRecursive",
      "start": 41,
      "end": 48,
      "time": "O(n+1)",
      "space": "O(h+1) recursion stack",
      "idea": "Inorder visits a strict BST in ascending order; capture the node where the shared counter first reaches zero.",
      "timeWhy": "The helper returns from only the matching frame, not from every active ancestor. Ancestors continue their traversal after the match, so even a small k can still cost Θ(n). There is no general O(h+k) bound for this implementation.",
      "spaceWhy": "Shared rank/answer references are constant storage; at most h active recursive frames and no inorder result vector.",
      "steps": [
        "Initialize answer to −1 and pass rank/answer by reference.",
        "Recurse into left subtree.",
        "Decrement k at current node; when zero record data and return from this frame (skip its right subtree).",
        "Otherwise recurse right; wrapper returns the saved answer."
      ],
      "note": "The found answer persists but traversal is not globally stopped. Ranks are one-based. The source uses −1 both for an absent answer and for a legitimate key −1; Arena uses NONE for absence. Keep the independent reference available. Invalid rank is not explicitly validated; avoid extreme invalid integers that can underflow the decrementing counter. A skewed BST can have h=n; recursive calls can exhaust the native call stack. The independent practice reference avoids native recursion at the full input bound.",
      "helpers": [
        {
          "name": "helper",
          "start": 26,
          "end": 39
        }
      ]
    },
    {
      "id": "source-kthsmallestmorris",
      "name": "Morris inorder — constant-workspace rank",
      "sourceName": "kthSmallestMorris",
      "start": 59,
      "end": 99,
      "time": "O(n+1)",
      "space": "O(1) auxiliary workspace",
      "idea": "Use temporary predecessor threads to simulate inorder without an explicit stack. Capture the kth visit but finish the traversal so every thread is removed.",
      "timeWhy": "Every real node is visited at most twice; each original predecessor right edge is traversed at most twice. The loop intentionally continues to the end even after finding the rank, so Θ(n) work for a nonempty tree.",
      "spaceWhy": "Only current/predecessor pointers, rank and answer. Uses existing links for threads, allocates no nodes or result array.",
      "steps": [
        "For current with no left child decrement rank, record at zero, move right.",
        "Otherwise find the rightmost predecessor in current left subtree, stopping if threaded back to current.",
        "If predecessor right is null, thread it to current and descend left.",
        "On second encounter remove the thread, decrement rank and capture if zero; move right. Return after all threads are restored."
      ],
      "note": "Normal completion restores every modified right link; early return at rank k would risk leaving a cycle. Requires an acyclic BST with exclusive access while threaded. Ranks are one-based. The source uses −1 both for an absent answer and for a legitimate key −1; Arena uses NONE for absence. Keep the independent reference available. Invalid rank is not explicitly validated; avoid extreme invalid integers that can underflow the decrementing counter. "
    }
  ],
  "bst-kth-largest": [
    {
      "id": "source-kthlargest_method1",
      "name": "Count nodes + ascending rank conversion",
      "sourceName": "kthLargest_Method1",
      "start": 51,
      "end": 64,
      "time": "O(n+1)",
      "space": "O(h+1) recursion stack",
      "idea": "For n distinct keys, the kth largest equals the (n−k+1)th smallest. First obtain n, then use recursive ascending inorder for the converted rank.",
      "timeWhy": "countNodes visits all n nodes; inorderKth visits at most n nodes (no global early stop). Both traversals are sequential, so O(n) total rather than O(n²).",
      "spaceWhy": "Each traversal has O(h) recursion frames; they run one after the other, not nested. Counter, target and answer take constant storage.",
      "steps": [
        "Count nodes via countNodes recursion.",
        "Convert one-based rank k to n−k+1.",
        "Recursively visit in ascending order and decrement target at every visited node.",
        "Capture when target reaches zero and return answer."
      ],
      "note": "Always incurs a full count pass, even for k=1. The rank conversion can overflow for extreme invalid int ranks and −1 is ambiguous. The source uses −1 both for an absent answer and for a legitimate key −1; Arena uses NONE for absence. Keep the independent reference available. A skewed BST can have h=n; recursive calls can exhaust the native call stack. The independent practice reference avoids native recursion at the full input bound.",
      "helpers": [
        {
          "name": "countNodes",
          "start": 24,
          "end": 34
        },
        {
          "name": "inorderKth",
          "start": 36,
          "end": 49
        }
      ]
    },
    {
      "id": "source-kthlargest_method2",
      "name": "Reverse inorder — decrement rank from largest",
      "sourceName": "kthLargest_Method2",
      "start": 90,
      "end": 97,
      "time": "O(n+1)",
      "space": "O(h+1) recursion stack",
      "idea": "Right-root-left visits keys in descending order; record the node at rank k without counting or storing all the keys.",
      "timeWhy": "Unlike the O(h+k) source comment, reverseInorder stops only the frame where k becomes zero. Ancestors still decrement k and can visit their left subtrees. Worst case Θ(n), even for k=1 on a balanced tree.",
      "spaceWhy": "Reference-passed rank and answer are constant; recursion depth h. No extra vector or count traversal.",
      "steps": [
        "Initialize answer to −1.",
        "Recurse into the right subtree.",
        "Decrement k and save current data if it reaches zero; return this frame only.",
        "Otherwise recurse into left subtree, then return saved answer."
      ],
      "note": "The comment’s O(h+k) would need propagated termination or an iterative early stop. This implementation does not guarantee it. Ranks are one-based. The source uses −1 both for an absent answer and for a legitimate key −1; Arena uses NONE for absence. Keep the independent reference available. Invalid rank is not explicitly validated; avoid extreme invalid integers that can underflow the decrementing counter. A skewed BST can have h=n; recursive calls can exhaust the native call stack. The independent practice reference avoids native recursion at the full input bound.",
      "helpers": [
        {
          "name": "reverseInorder",
          "start": 75,
          "end": 88
        }
      ]
    }
  ],
  "bst-validate": [
    {
      "id": "source-isvalidbst",
      "name": "Recursive exclusive ancestor bounds",
      "sourceName": "isValidBST",
      "start": 47,
      "end": 50,
      "time": "O(n+1)",
      "space": "O(h+1) recursion stack",
      "idea": "Every node must satisfy all ancestor constraints, not just comparisons with its immediate children. Propagate an exclusive (low, high) interval.",
      "timeWhy": "Each visited node checks two inequalities and schedules two child calls. Short-circuiting may reject early; a valid tree requires visiting all n nodes.",
      "spaceWhy": "At most h active recursion frames, each storing node and two long long bounds. No inorder array.",
      "steps": [
        "Initialize low=LLONG_MIN and high=LLONG_MAX.",
        "Null subtree is valid; reject data ≤ low or ≥ high.",
        "Check left with high set to current key.",
        "Check right with low set to current key; both must succeed."
      ],
      "note": "Strict comparison rejects duplicates, and wide bounds accept legitimate INT_MIN and INT_MAX keys. Source is recursive; independent reference uses an explicit stack for deep trees. A skewed BST can have h=n; recursive calls can exhaust the native call stack. The independent practice reference avoids native recursion at the full input bound.",
      "helpers": [
        {
          "name": "helper",
          "start": 35,
          "end": 45
        }
      ]
    }
  ],
  "bst-lca": [
    {
      "id": "source-lca_recursive",
      "name": "Recursive BST split-point search",
      "sourceName": "LCA_Recursive",
      "start": 26,
      "end": 40,
      "time": "O(h+1)",
      "space": "O(h+1) recursion stack",
      "idea": "If both target keys are smaller than current, both lie on the left; if both larger, both lie on the right. Otherwise current is their first split point (or a target ancestor).",
      "timeWhy": "Every comparison directs the search down one branch, at most h nodes with constant work per node. This cost assumes the targets actually exist.",
      "spaceWhy": "At most h recursion frames on one branch, with scalar comparisons. The tail recursion is not guaranteed to be optimized.",
      "steps": [
        "Start with root and two non-null target node pointers.",
        "If both target values are smaller, move or recurse left.",
        "If both larger, move or recurse right.",
        "Otherwise return current as split point; null means no split was found."
      ],
      "note": "Compares target data, not identity; no membership validation. A missing key can still produce a split point (e.g. 2 and absent 5 under root 8 return 4). A null target dereferences null on nonempty input. Arena validates both keys first and returns NONE if missing. A skewed BST can have h=n; recursive calls can exhaust the native call stack. The independent practice reference avoids native recursion at the full input bound."
    },
    {
      "id": "source-lca_iterative",
      "name": "Iterative BST split-point search",
      "sourceName": "LCA_Iterative",
      "start": 51,
      "end": 71,
      "time": "O(h+1)",
      "space": "O(1) auxiliary workspace",
      "idea": "If both target keys are smaller than current, both lie on the left; if both larger, both lie on the right. Otherwise current is their first split point (or a target ancestor).",
      "timeWhy": "Every comparison directs the search down one branch, at most h nodes with constant work per node. This cost assumes the targets actually exist.",
      "spaceWhy": "Only a local current pointer and two target pointers.",
      "steps": [
        "Start with root and two non-null target node pointers.",
        "If both target values are smaller, move or recurse left.",
        "If both larger, move or recurse right.",
        "Otherwise return current as split point; null means no split was found."
      ],
      "note": "Compares target data, not identity; no membership validation. A missing key can still produce a split point (e.g. 2 and absent 5 under root 8 return 4). A null target dereferences null on nonempty input. Arena validates both keys first and returns NONE if missing. "
    }
  ],
  "bst-from-preorder": [
    {
      "id": "source-bstfrompreorder_method1",
      "name": "Recursive upper bound — consume preorder once",
      "sourceName": "bstFromPreorder_Method1",
      "start": 49,
      "end": 56,
      "time": "O(n+1)",
      "space": "O(h+1) recursion stack + O(n) allocated output nodes",
      "idea": "Preorder visits root before its left/right subtrees. A shared cursor consumes the next key when it satisfies the current upper bound; otherwise it belongs to an ancestor’s later subtree.",
      "timeWhy": "Every accepted key advances i exactly once; each node schedules two child calls, including bounded failed/null calls. No sorting or hash lookup.",
      "spaceWhy": "Bound and cursor are scalar; O(h) recursion stack and n newly allocated raw Node objects forming the output.",
      "steps": [
        "Initialize i=0 and upper bound INT_MAX.",
        "Return null if i reaches size or the next key exceeds bound.",
        "Allocate node with next preorder key and advance cursor.",
        "Build left with node value as new bound, then right with inherited bound."
      ],
      "note": "Correct under guaranteed valid distinct BST preorder, including INT_MAX (test is > bound). With arbitrary input it does not enforce a lower bound; e.g. [8,10,5] is consumed as a non-BST. It admits duplicates on the left; invalid arrays are outside practice constraints. A skewed BST can have h=n; recursive calls can exhaust the native call stack. The independent practice reference avoids native recursion at the full input bound. Caller owns allocated nodes.",
      "helpers": [
        {
          "name": "buildBST_Bound",
          "start": 26,
          "end": 47
        }
      ],
      "relatedUtilities": [
        {
          "name": "inorderTraversal",
          "start": 139,
          "end": 149
        }
      ]
    },
    {
      "id": "source-bstfrompreorder_method2",
      "name": "Sort inorder + indexed recursive reconstruction",
      "sourceName": "bstFromPreorder_Method2",
      "start": 111,
      "end": 133,
      "time": "O(n log(n+1)+1) expected; O(n²+1) worst hash work",
      "space": "O(n) copied inorder and index map + O(h+1) recursion stack + O(n) allocated output nodes",
      "idea": "Inorder of a strict BST is sorted. Sort a copy of preorder to get inorder; use the root preorder element and its unique inorder index to split the two child ranges.",
      "timeWhy": "Copy/sort costs O(n log(n+1)); n expected constant hash insertions and root lookups. Collisions can give O(n²) map work. Every node is allocated once.",
      "spaceWhy": "Copied inorder vector and n-key unordered_map take O(n); recursive range frames O(h); output tree holds n allocated nodes. Sorting also uses a typical logarithmic work stack.",
      "steps": [
        "Copy preorder to inorder and sort it.",
        "Build key→inorder-index map.",
        "Use first element of each preorder range as root and calculate numsLeft from its inorder index.",
        "Recursively build matching left/right ranges and return the allocated subtree."
      ],
      "note": "Requires valid preorder and distinct keys; map positions would overwrite on duplicate keys. Original preorder vector is not mutated. Empty range returns null. The related recursive inorder printer does not encode shape; choose full source to see demonstration. A skewed BST can have h=n; recursive calls can exhaust the native call stack. The independent practice reference avoids native recursion at the full input bound. Caller owns the allocated nodes.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "buildTree",
          "start": 69,
          "end": 109
        }
      ],
      "relatedUtilities": [
        {
          "name": "inorderTraversal",
          "start": 139,
          "end": 149
        }
      ]
    }
  ],
  "bst-predecessor-successor": [
    {
      "id": "source-succpredbst",
      "name": "Single search path + two extrema on equality",
      "sourceName": "succPredBST",
      "start": 32,
      "end": 78,
      "time": "O(h+1)",
      "space": "O(1) auxiliary workspace + two returned values",
      "idea": "While searching, nodes below key are predecessor candidates and above key are successor candidates. On an exact match, use the left subtree maximum and right subtree minimum if they exist.",
      "timeWhy": "The main path visits at most h nodes; two optional extreme-spine walks lie below the matched node and each has length at most h. Combined O(h), not O(n) for a shallow BST.",
      "spaceWhy": "Two int candidates, root/current pointers and a fixed two-element return vector; no recursion or tree mutation.",
      "steps": [
        "Initialize predecessor and successor to −1.",
        "When data < key, record predecessor and move right; when data > key record successor and move left.",
        "On equality follow right spine of left subtree and left spine of right subtree to improve candidates, then stop.",
        "Return vector in predecessor, successor order."
      ],
      "note": "Strict predecessor/successor exclude equality even if queried key is absent. The source uses −1 both for an absent answer and for a legitimate key −1; Arena uses NONE for absence. Keep the independent reference available. Empty tree returns {−1,−1}; practice returns NONE NONE."
    }
  ],
  "bst-two-sum": [
    {
      "id": "source-findtarget",
      "name": "Sorted inorder + inward two pointers",
      "sourceName": "findTarget",
      "start": 41,
      "end": 65,
      "time": "O(n+1)",
      "space": "O(n) inorder vector + O(h+1) recursion stack",
      "idea": "Inorder of a strict BST is sorted; if endpoint sum is too small, discard the smaller key, and if too large discard the larger key. Stop on equality or when pointers meet.",
      "timeWhy": "Recursive inorder visits all n nodes and appends n values. Each two-pointer iteration moves one endpoint inward or stops; at most n−1 iterations.",
      "spaceWhy": "Inorder vector holds n keys; recursion depth h during collection. The pointer scan uses only two indices and a sum.",
      "steps": [
        "Collect sorted values with findInorder.",
        "Initialize l at first and r at last index.",
        "While l<r, compare endpoint sum with target; advance l for smaller sum, decrement r for larger sum.",
        "On equal return true; when indices meet return false, so one node cannot be reused."
      ],
      "note": "Source target and sum are int. Valid practice target 4,294,967,293 from INT_MAX and INT_MAX−1 needs 64 bits; even an in-range target can encounter signed overflow while comparing endpoints. Empty vector also computes unsigned size()-1 before narrowing to int; avoid relying on that conversion. Practice casts before adding, accepts long long target and uses safe indices. A skewed BST can have h=n; recursive calls can exhaust the native call stack. The independent practice reference avoids native recursion at the full input bound.",
      "helpers": [
        {
          "name": "findInorder",
          "start": 29,
          "end": 39
        }
      ]
    }
  ],
  "bst-recover": [
    {
      "id": "source-recovertree",
      "name": "Recursive inorder inversions — repair two swapped keys",
      "sourceName": "recoverTree",
      "start": 83,
      "end": 98,
      "time": "O(n+1)",
      "space": "O(h+1) recursion stack + O(1) global pointer state per call",
      "idea": "A strict BST has ascending inorder. When two nodes are swapped, the first inverted pair reveals the misplaced high value, and the last inverted pair reveals the misplaced low value; one inversion means adjacent ranks.",
      "timeWhy": "Recursive inorder visits every node once; checks one adjacent-value relation per node. At most two candidate updates and one final data swap beyond traversal.",
      "spaceWhy": "O(h) recursive frames and four shared global pointers. Each invocation additionally allocates an INT_MIN sentinel Node that is never deleted; repeated calls leak one node per call.",
      "steps": [
        "Reset firstNode, middleNode and lastNode; allocate prevNode sentinel with INT_MIN.",
        "Traverse inorder, comparing previous data with current data.",
        "On first inversion save prev as first and current as middle; on a later inversion set last to current.",
        "Swap first/last if two inversions, otherwise first/middle if one; no inversions means leave tree unchanged."
      ],
      "note": "Only restores a strict BST with distinct keys that is unchanged or has exactly two swapped values; it swaps data, not node links. Global prevNode/firstNode/middleNode/lastNode declarations outside selected functions are required: use full original source. Globals are reset but not reentrant/thread-safe; new Node(INT_MIN) sentinel leaks every invocation (including empty input). INT_MIN itself is valid because inversion uses strict >. A skewed BST can have h=n; recursive calls can exhaust the native call stack. The independent practice reference avoids native recursion at the full input bound. Related inorderTraversal only prints.",
      "helpers": [
        {
          "name": "inorder",
          "start": 57,
          "end": 81
        }
      ],
      "relatedUtilities": [
        {
          "name": "inorderTraversal",
          "start": 100,
          "end": 108
        }
      ]
    }
  ],
  "graph-adjacency-matrix": [
    {
      "id": "source-main",
      "name": "Symmetric adjacency matrix",
      "sourceName": "main",
      "start": 4,
      "end": 33,
      "time": "O(n² + m)",
      "space": "O(n²)",
      "idea": "Store both directions of every edge so a connection query takes one lookup.",
      "timeWhy": "For n vertices, zeroing and printing the table each touch n² entries. Each of m edges takes two writes.",
      "spaceWhy": "The program owns an (n+1) by (n+1) integer table so labels start at 1.",
      "note": "The original main reads input and prints line breaks. Arena requires literal | separators and EMPTY when n is zero. Repeated edges would collapse to one entry.",
      "steps": [
        "Read n and m, then allocate a zero matrix.",
        "For each pair u, v set both [u][v] and [v][u] to 1.",
        "Print rows 1 through n, skipping row and column zero."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-adjacency-list": [
    {
      "id": "source-main",
      "name": "Adjacency lists in input order",
      "sourceName": "main",
      "start": 4,
      "end": 31,
      "time": "O(n + m)",
      "space": "O(n + m)",
      "idea": "Keep only the neighbors of each vertex. This avoids scanning n columns when a vertex has few neighbors.",
      "timeWhy": "Building n vectors takes linear time. Each of m edges produces two amortized constant-time appends and two printed labels.",
      "spaceWhy": "The n+1 vector headers and 2m neighbor entries account for the storage.",
      "note": "This main reads a graph. Its runtime-sized array of vectors is a GNU extension. Arena uses standard vectors and requires EMPTY on isolated rows plus | between rows.",
      "steps": [
        "Create a list for each 1-based label.",
        "Append v to u and u to v as each pair arrives.",
        "Print the vertex and walk its list without sorting."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-bfs": [
    {
      "id": "source-bfs",
      "name": "BFS from vertex 0",
      "sourceName": "bfs",
      "start": 29,
      "end": 57,
      "time": "O(V + E)",
      "space": "O(V)",
      "idea": "A FIFO queue visits all vertices at one distance before advancing to the next.",
      "timeWhy": "Initialize V marks, then scan the reachable adjacency lists once. At most 2E neighbor entries are examined.",
      "spaceWhy": "A vertex can enter the queue once. Marks and queue need O(V), with up to V vertices in the result.",
      "note": "Only the component of 0 is visited. Marking at enqueue prevents duplicates on a diamond. The original writes vis[0] even for an empty graph. Practice handles V = 0.",
      "steps": [
        "Mark vertex 0 before adding it to the queue.",
        "Pop the front vertex and append it to the answer.",
        "Mark each unseen neighbor immediately and enqueue it in input order."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-dfs": [
    {
      "id": "source-dfs",
      "name": "Recursive DFS preorder",
      "sourceName": "dfs",
      "start": 46,
      "end": 55,
      "time": "O(V + E)",
      "space": "O(V)",
      "idea": "Follow the first unseen neighbor as far as possible before returning to the next sibling.",
      "timeWhy": "After allocating V marks, each reachable vertex enters once and each reachable adjacency entry is read once.",
      "spaceWhy": "The visited vector and up to V nested calls on a chain are linear. The returned order also has at most V labels.",
      "note": "Requires vertex 0 and ignores disconnected components. The reference stores the next neighbor index in explicit frames so long paths preserve recursive order without risking stack overflow.",
      "steps": [
        "Enter vertex 0 and mark it immediately.",
        "Record the current vertex before descending.",
        "Explore unseen neighbors in order, returning to the suspended loop after each call."
      ],
      "helpers": [
        {
          "name": "dfsTraversal",
          "start": 28,
          "end": 44
        }
      ],
      "editorialIndex": 0
    }
  ],
  "graph-connected-components": [
    {
      "id": "source-getcomponents",
      "name": "One DFS tree per component",
      "sourceName": "getComponents",
      "start": 50,
      "end": 70,
      "time": "O(V + E)",
      "space": "O(V)",
      "idea": "An unseen root starts a new group because every earlier search already exhausted its reachable vertices.",
      "timeWhy": "The outer loop checks V roots. DFS scans 2E adjacency entries in total. Copying completed groups costs O(V) across all groups.",
      "spaceWhy": "Marks, the largest temporary group and recursion depth are each at most V. Output stores V labels across all groups.",
      "note": "Neighbor order controls the printed order within groups. A chain can need V recursive calls. The practice version emulates them with explicit frames.",
      "steps": [
        "Scan vertices in ascending order, skipping marked ones.",
        "Start a temporary component and mark vertices on entry to DFS.",
        "Append the completed component and repeat, keeping isolated vertices as singletons."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 32,
          "end": 48
        }
      ],
      "editorialIndex": 0
    }
  ],
  "graph-provinces-dfs": [
    {
      "id": "source-findcirclenum",
      "name": "Convert the matrix, then run DFS",
      "sourceName": "findCircleNum",
      "start": 44,
      "end": 78,
      "time": "O(n²)",
      "space": "O(n + m)",
      "idea": "Build neighbor lists from the city matrix and count how often a traversal has to restart.",
      "timeWhy": "All n² cells are inspected. For m undirected connections, DFS reads 4m entries because both symmetric cells add both directions.",
      "spaceWhy": "The extra lists hold n headers and 4m labels. Marks and recursion use O(n). Dense input can need another quadratic allocation.",
      "note": "For two connected cities the two symmetric cells insert each neighbor twice. Marking prevents double counting. Traversing matrix rows directly saves this copy.",
      "steps": [
        "Skip the diagonal and read every other matrix cell.",
        "For a one, append both directions of the connection.",
        "Increment the province count whenever DFS starts from an unvisited city."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 29,
          "end": 42
        }
      ],
      "editorialIndex": 0
    }
  ],
  "graph-islands-dfs": [
    {
      "id": "source-numislands",
      "name": "Recursive four-way island search",
      "sourceName": "numIslands",
      "start": 61,
      "end": 86,
      "time": "O(RC)",
      "space": "O(RC)",
      "idea": "The first unseen land cell in a component contributes exactly one island.",
      "timeWhy": "On an R by C grid, scanning costs RC and each land cell checks four neighbors once.",
      "spaceWhy": "The visited matrix covers every cell. A winding island can also require RC recursive frames.",
      "note": "The grid stays unchanged. Diagonal contact does not join islands. The source reads grid[0] immediately, so an empty outer vector needs a guard. Practice uses an explicit stack.",
      "steps": [
        "Scan for an unmarked character '1'.",
        "Increment the island count and mark the current cell before descending.",
        "Follow only in-bounds land above, right, below and left, then resume the scan."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 32,
          "end": 59
        }
      ]
    }
  ],
  "graph-islands-bfs": [
    {
      "id": "source-numislands",
      "name": "Queue flood fill with separate marks",
      "sourceName": "numIslands",
      "start": 71,
      "end": 96,
      "time": "O(RC)",
      "space": "O(RC)",
      "idea": "Drain one connected patch from the queue before counting the next island.",
      "timeWhy": "The R by C scan finds seeds. Marking on discovery ensures at most RC pops and four checks per pop.",
      "spaceWhy": "A separate visited matrix uses RC marks. The queue holds at most RC coordinates.",
      "note": "The original keeps the input intact and assumes grid[0] exists. The reference reuses the mutable grid for marking and accepts an empty grid.",
      "steps": [
        "Find the first unmarked land cell and count a new island.",
        "Mark and enqueue it, then take cells from the front.",
        "Mark each unvisited four-way land neighbor before enqueueing it."
      ],
      "helpers": [
        {
          "name": "bfs",
          "start": 31,
          "end": 69
        }
      ]
    }
  ],
  "graph-flood-fill": [
    {
      "id": "source-floodfill",
      "name": "Recolor a copy with DFS",
      "sourceName": "floodFill",
      "start": 72,
      "end": 94,
      "time": "O(RC)",
      "space": "O(RC)",
      "idea": "Read eligibility from the original image and use the recolored copy to remember which pixels were visited.",
      "timeWhy": "Copying an R by C image already takes RC work, even when the starting region contains one pixel. Each visited pixel checks four sides.",
      "spaceWhy": "Recursion can reach RC frames. The separate output image stores another RC colors.",
      "note": "The start must be valid. If the replacement equals the original, every matching neighbor already has that color and recursion stops. The reference fills in place.",
      "steps": [
        "Copy the image and save the original starting color.",
        "Paint the starting pixel in the copy.",
        "Only visit a neighbor when its input color matches and its output color still differs from the target."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 41,
          "end": 70
        }
      ]
    }
  ],
  "graph-rotten-oranges": [
    {
      "id": "source-orangesrotting",
      "name": "Simultaneous spread with timestamps",
      "sourceName": "orangesRotting",
      "start": 38,
      "end": 111,
      "time": "O(RC)",
      "space": "O(RC)",
      "idea": "Start all rotten oranges at minute zero. The first wave to reach a fresh orange determines its time.",
      "timeWhy": "Scan the R by C grid once. A marked orange cannot enter the queue again, so there are at most 4RC neighbor tests.",
      "spaceWhy": "The visited matrix and queue of coordinates with timestamps each use at most RC entries.",
      "note": "Two waves meeting at one orange must count it once. No fresh oranges means zero minutes. The original accesses grid[0] before checking for an empty grid.",
      "steps": [
        "Enqueue all rotten cells with time zero and count the fresh cells.",
        "Give each newly reached fresh neighbor the current time plus one and mark it immediately.",
        "Return the greatest time if every fresh orange was reached, otherwise return −1."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-undirected-cycle-bfs": [
    {
      "id": "source-iscycle",
      "name": "BFS with the incoming parent",
      "sourceName": "isCycle",
      "start": 74,
      "end": 90,
      "time": "O(V + E)",
      "space": "O(V)",
      "idea": "A visited neighbor other than the parent closes a cycle through the BFS tree of a simple undirected graph.",
      "timeWhy": "Each of V vertices enters once and the adjacency lists contain 2E entries. A cycle may stop the search earlier.",
      "spaceWhy": "There is one mark per vertex and at most V queued vertex-parent pairs. The caller supplies the lists.",
      "note": "The edge back to a parent is the same undirected edge seen twice. The outer loop matters when only a later component contains a cycle.",
      "steps": [
        "Start BFS from each unvisited root with parent −1.",
        "Mark newly discovered vertices before queueing them with their parent.",
        "If a visited neighbor differs from the parent, return true. Return false after all components finish."
      ],
      "helpers": [
        {
          "name": "bfs",
          "start": 38,
          "end": 72
        }
      ],
      "editorialIndex": 1
    }
  ],
  "graph-undirected-cycle-dfs": [
    {
      "id": "source-iscycle",
      "name": "Recursive parent-aware DFS",
      "sourceName": "isCycle",
      "start": 56,
      "end": 73,
      "time": "O(V + E)",
      "space": "O(V)",
      "idea": "In a simple undirected graph, a tree edge can be followed back once without proving a cycle.",
      "timeWhy": "Across the forest each vertex is entered once. Every undirected edge contributes two neighbor checks at most.",
      "spaceWhy": "V marks plus a possible chain of V recursive calls dominate the auxiliary storage.",
      "note": "Use this rule for simple undirected graphs. Directed edges need an active-path test. The iterative practice version avoids deep recursive calls.",
      "steps": [
        "Begin at every unseen vertex and pass −1 as its parent.",
        "Mark the vertex and recurse on each unseen neighbor, passing the current vertex as parent.",
        "Propagate a cycle immediately when a visited neighbor is different from the parent."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 32,
          "end": 54
        }
      ]
    }
  ],
  "graph-zero-one-matrix": [
    {
      "id": "source-updatematrix",
      "name": "Nearest zero by simultaneous BFS",
      "sourceName": "updateMatrix",
      "start": 50,
      "end": 113,
      "time": "O(RC)",
      "space": "O(RC)",
      "idea": "All zero cells start at distance zero. The first wave to claim a cell follows a shortest four-way route.",
      "timeWhy": "The R by C initialization and at most four checks per discovered cell take linear time in the cell count.",
      "spaceWhy": "Visited flags and the queue take O(RC). A separate distance matrix is returned.",
      "note": "With no zero the queue starts empty. The original returns all zeros where practice requires −1 in every cell. The source also assumes the first row exists.",
      "steps": [
        "Mark and queue every zero with distance zero.",
        "Write the popped distance and enqueue each unmarked neighbor one step farther away.",
        "Return the distance matrix after the queue empties."
      ]
    }
  ],
  "graph-surrounded-regions": [
    {
      "id": "source-solve",
      "name": "Protect boundary O cells first",
      "sourceName": "solve",
      "start": 73,
      "end": 139,
      "time": "O(RC)",
      "space": "O(RC)",
      "idea": "Every region that can escape has a four-way path to a boundary O. Start the search at those exits.",
      "timeWhy": "Boundary scans cost O(R+C). The final R by C scan and at most one visit per O give O(RC) for nonempty boards.",
      "spaceWhy": "The visited grid and, in the worst case, a recursive path through all RC cells are additional storage.",
      "note": "The function mutates the board. An O touching the boundary only diagonally can still be captured. Both dimensions must be positive for the source boundary indexing.",
      "steps": [
        "Start DFS at every unmarked O on the outer rows and columns.",
        "Mark its entire four-way O region as protected.",
        "Change each remaining unmarked O to X in the original board."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 39,
          "end": 71
        }
      ]
    }
  ],
  "graph-enclaves": [
    {
      "id": "source-numenclaves",
      "name": "Count land unreachable from the boundary",
      "sourceName": "numEnclaves",
      "start": 78,
      "end": 146,
      "time": "O(RC)",
      "space": "O(RC)",
      "idea": "Mark every cell that can walk off the grid. The remaining land cells are exactly the enclaves.",
      "timeWhy": "For an R by C grid, each marked land cell checks four directions. One final scan counts the remainder.",
      "spaceWhy": "The visited grid has RC entries. A snake-shaped boundary component can require as many recursive frames.",
      "note": "The result counts cells. A trapped region of three cells contributes three. Empty dimensions require a guard before accessing the first row or column.",
      "steps": [
        "Use land cells on the four borders as starting points.",
        "Follow adjacent land and mark every reachable cell.",
        "Count each unmarked land cell during the final pass."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 44,
          "end": 76
        }
      ]
    }
  ],
  "graph-distinct-islands": [
    {
      "id": "source-countdistinctislands",
      "name": "Translate islands to offset sequences",
      "sourceName": "countDistinctIslands",
      "start": 82,
      "end": 118,
      "time": "O(RC log(RC + 1))",
      "space": "O(RC)",
      "idea": "Using the same origin rule and neighbor order makes translated copies produce the same sequence of coordinates.",
      "timeWhy": "For a shape of s cells, each ordered-set comparison can inspect s coordinate pairs. At most O(log(RC+1)) comparisons per insertion and at most RC total pairs give the bound.",
      "spaceWhy": "Across all distinct stored shapes there are at most RC pairs. Marks, the current vector and recursion also fit in O(RC).",
      "note": "The source expects L and W and reads the first row. Rotations and reflections are distinct unless translation alone aligns them. The reference sorts offsets to remove dependence on traversal order.",
      "steps": [
        "Choose the first L in row-major order as the island origin.",
        "Walk up, right, down and left in that order and record each offset from the origin.",
        "Insert the complete offset vector into a set and return its size."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 42,
          "end": 80
        }
      ]
    }
  ],
  "graph-bipartite": [
    {
      "id": "source-isbipartite",
      "name": "Two colors by recursive DFS",
      "sourceName": "isBipartite",
      "start": 76,
      "end": 96,
      "time": "O(V + E)",
      "space": "O(V)",
      "idea": "Each edge forces its endpoints to have opposite colors. A contradiction rules out a bipartition.",
      "timeWhy": "Each vertex gets a color once. Scanning the complete undirected forest visits at most 2E adjacency entries.",
      "spaceWhy": "The color array has V entries and nested DFS calls can follow a chain of V vertices.",
      "note": "Starting each component matters when an odd cycle is disconnected from vertex 0. An isolated vertex can be assigned either color.",
      "steps": [
        "Assign color 0 to an unseen component root.",
        "Give every uncolored neighbor the opposite color and recurse.",
        "Reject a same-color edge immediately. Accept once every component has passed."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 45,
          "end": 74
        }
      ]
    }
  ],
  "graph-directed-cycle-dfs": [
    {
      "id": "source-iscyclic",
      "name": "Detect a back edge on the active path",
      "sourceName": "isCyclic",
      "start": 85,
      "end": 118,
      "time": "O(V + E)",
      "space": "O(V + E)",
      "idea": "Only a return to a vertex still active in the current DFS proves a directed cycle.",
      "timeWhy": "Building lists costs O(V+E). Each vertex is entered once and each arc is checked at most once during DFS.",
      "spaceWhy": "The function builds adjacency lists from E arcs. Two V-length arrays and the call stack track visits and active paths.",
      "note": "Two paths may meet at a finished vertex in a DAG. Testing visited alone would give a false alarm. A self-loop immediately reaches an active vertex.",
      "steps": [
        "Build the directed adjacency lists and scan every possible root.",
        "Mark each new vertex visited and active, then explore its outgoing arcs.",
        "Report a cycle on an arc to an active vertex. Clear the active flag on normal return."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 55,
          "end": 83
        }
      ]
    }
  ],
  "graph-course-schedule-dfs": [
    {
      "id": "source-canfinish",
      "name": "DFS intent · source fails to compile",
      "sourceName": "canFinish",
      "start": 94,
      "end": 129,
      "time": "O(V + E) intended",
      "space": "O(V + E) intended",
      "idea": "Completing all courses requires an acyclic prerequisite graph. The DFS helper tracks unfinished dependencies.",
      "timeWhy": "The intended algorithm builds V lists from E pairs and processes each course and prerequisite at most once during the search.",
      "spaceWhy": "The intended graph, two flag arrays and up to V active calls use linear space in the graph size.",
      "note": "Line 108 contains the bare text prereq -> course. This original file fails to compile. The costs describe the intended traversal. Choose Practice reference for runnable C++.",
      "steps": [
        "Read a pair as course followed by prerequisite and direct the edge from prerequisite to course.",
        "Check each unseen course using the active-path DFS helper.",
        "Return false on a directed cycle and true after every root finishes."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 64,
          "end": 92
        }
      ],
      "relatedOnly": true
    }
  ],
  "graph-safe-states-dfs": [
    {
      "id": "source-eventualsafenodes",
      "name": "DFS with safe exits and retained flags",
      "sourceName": "eventualSafeNodes",
      "start": 97,
      "end": 127,
      "time": "O(V + E)",
      "space": "O(V)",
      "idea": "A vertex is safe only if all of its outgoing paths finish safely. One route to a cycle is enough to disqualify it.",
      "timeWhy": "Each vertex starts its DFS once. All neighbor loops together inspect at most E arcs. The final pass checks V flags.",
      "spaceWhy": "Three arrays and the deepest active chain use O(V). The graph is already supplied as lists.",
      "note": "Early returns leave flags set even after those calls exit. Here a set flag can mean either active or already known unsafe. The reference distinguishes these states explicitly.",
      "steps": [
        "Mark a vertex visited and set its path flag.",
        "Return early when any child is unsafe or an outgoing edge meets a set path flag.",
        "Only on full success clear the path flag and mark the vertex safe. Collect safe labels in ascending order."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 62,
          "end": 95
        }
      ]
    }
  ],
  "graph-word-ladder-1": [
    {
      "id": "source-ladderlength",
      "name": "Generate one-letter neighbors with BFS",
      "sourceName": "ladderLength",
      "start": 67,
      "end": 114,
      "time": "O(26(n+1)L²) expected",
      "space": "O((n+1)L)",
      "idea": "Generate neighbors only for reached words instead of comparing every pair of dictionary entries.",
      "timeWhy": "For n entries of length L, at most n+1 words are expanded. Each tries 26L candidates. Hashing a candidate reads O(L) characters. Severe collisions can add a factor of n.",
      "spaceWhy": "The remaining dictionary and queued word copies use O((n+1)L) characters. There is no explicit edge list.",
      "note": "The length counts words. Equal start and target give 1 even if the word is absent from the dictionary. Immediate erasure is safe when only one shortest length is required.",
      "steps": [
        "Put dictionary words in a hash set and queue the start at length one.",
        "Replace one position at a time, restoring its original character before moving on.",
        "Erase a discovered word as it enters the queue. Return the length when the target is popped, or zero if unreachable."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-word-ladder-2": [
    {
      "id": "source-findladders",
      "name": "BFS of entire word sequences",
      "sourceName": "findLadders",
      "start": 79,
      "end": 156,
      "time": "O(nL + P(26L² + DL)) expected",
      "space": "O((n + QD)L) + output",
      "idea": "Keep a word available until the next depth begins so several shortest prefixes can reach it.",
      "timeWhy": "For n dictionary entries of length L, P queued paths of up to D words require O(PDL) copying plus at most 26L hashes per expansion, each reading L characters on average. P can be exponential.",
      "spaceWhy": "Q is the peak queue length. The queue copies up to D words per path, the dictionary holds at most n entries, and usedLevel records recent discoveries. Returned paths need their own storage.",
      "note": "Search continues through other queued branches after the first success. A small final answer can still require a large queue. The reference stores shortest predecessors, backtracks and sorts the output.",
      "steps": [
        "Start with a path containing only the starting word.",
        "At a depth change erase the previous level’s discoveries. Within a level, extend every matching prefix by one word.",
        "Collect target paths with the first successful length and skip expanding those target paths."
      ],
      "editorialIndex": 0
    }
  ],
  "graph-topological-dfs": [
    {
      "id": "source-toposort",
      "name": "Reverse DFS finish order",
      "sourceName": "topoSort",
      "start": 66,
      "end": 104,
      "time": "O(V + E)",
      "space": "O(V + E)",
      "idea": "On a DAG, every outgoing neighbor finishes before its predecessor. Reversing the finish list respects the dependencies.",
      "timeWhy": "Building V lists, reading E arcs, visiting each vertex and popping V labels all cost O(V+E) in total.",
      "spaceWhy": "The local adjacency lists take O(V+E). The visited array, finish stack and recursive calls each use up to V slots.",
      "note": "This original assumes a DAG. For 0 → 1 → 0 it still emits labels. Practice uses explicit active states and reports IMPOSSIBLE for cycles. The original runtime-sized array of lists requires a compiler extension.",
      "steps": [
        "Build outgoing lists in input order and start DFS roots in ascending order.",
        "Push a vertex only after all its unvisited children finish.",
        "Pop the finish stack to obtain the order."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 47,
          "end": 64
        }
      ]
    }
  ],
  "graph-topological-kahn": [
    {
      "id": "source-toposort",
      "name": "Kahn’s algorithm with a FIFO queue",
      "sourceName": "topoSort",
      "start": 33,
      "end": 93,
      "time": "O(V + E)",
      "space": "O(V + E)",
      "idea": "A vertex can be released when all incoming constraints have been removed.",
      "timeWhy": "Compute indegrees in one scan of the arcs. Each vertex enters the queue at most once, and processing it decrements each outgoing arc once.",
      "spaceWhy": "Local adjacency lists hold V headers and E arcs. Indegrees, queue and order require O(V) additional slots.",
      "note": "The original can return a partial order on a cycle. With only 0 → 1 and three vertices it yields 0 2 1. The practice min-heap chooses 0 1 2 and checks that all vertices were processed.",
      "steps": [
        "Count incoming arcs and queue all initial zero-indegree vertices.",
        "Pop the oldest ready vertex, append it and decrement each successor’s indegree.",
        "Queue a successor when its last dependency disappears and return the collected list."
      ]
    }
  ],
  "graph-directed-cycle-bfs": [
    {
      "id": "source-iscyclic",
      "name": "Detect cycles by counting removals",
      "sourceName": "isCyclic",
      "start": 52,
      "end": 115,
      "time": "O(V + E)",
      "space": "O(V + E)",
      "idea": "If every remaining vertex still has a predecessor, following those incoming edges must revisit a vertex.",
      "timeWhy": "Each directed edge adds one indegree and can cause one decrement. Each of V vertices leaves the queue at most once.",
      "spaceWhy": "The function builds V lists holding E edges, plus an indegree array and a ready queue of size at most V.",
      "note": "The unprocessed set can include descendants of a cycle. Its size establishes that a cycle exists, but it does not count exactly how many vertices lie on cycles. The local array of lists uses a GNU extension.",
      "steps": [
        "Compute indegrees and enqueue all sources.",
        "Count each removal, releasing successors when their indegree reaches zero.",
        "Return true if the removal count is smaller than V."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-course-schedule-bfs": [
    {
      "id": "source-canfinishbfs",
      "name": "Count completed courses with BFS",
      "sourceName": "canFinishBFS",
      "start": 115,
      "end": 175,
      "time": "O(V + E)",
      "space": "O(V + E)",
      "idea": "Unfinished prerequisites are indegrees. Each course becomes available when its last prerequisite is completed.",
      "timeWhy": "For V courses and E prerequisite pairs, building lists and counting edges take linear time. Each course is dequeued once at most.",
      "spaceWhy": "The adjacency lists use O(V+E). Indegrees and the queue hold O(V) more entries.",
      "note": "The canFinishBFS excerpt works with GNU C++17. The full file fails to compile because line 86 in its separate DFS alternative contains prereq -> course. Use Practice reference for a complete program.",
      "steps": [
        "Build edges from each prerequisite to its dependent course.",
        "Enqueue courses without prerequisites and count completions as they leave the queue.",
        "Remove each completed course’s outgoing constraints and compare the final count with V."
      ],
      "editorialIndex": 1
    },
    {
      "id": "source-canfinishdfs",
      "name": "DFS alternative · source fails to compile",
      "sourceName": "canFinishDFS",
      "start": 72,
      "end": 107,
      "time": "O(V + E) intended",
      "space": "O(V + E) intended",
      "idea": "The DFS alternative tries to reject dependencies that return to a course still being explored.",
      "timeWhy": "The intended build reads E pairs. Each of V courses is entered at most once and its outgoing arcs are scanned once.",
      "spaceWhy": "The intended adjacency lists, visited flags and active calls require O(V+E) in total.",
      "note": "Line 86 contains prereq -> course as an expression on an integer. This DFS alternative fails to compile. The separate canFinishBFS function does not call this helper.",
      "steps": [
        "Turn each prerequisite into an edge toward the course.",
        "Start DFS at each unseen course and mark the active chain.",
        "Reject an edge to an active course. Clear its path mark on a normal return."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 45,
          "end": 70
        }
      ],
      "relatedOnly": true
    }
  ],
  "graph-course-schedule-2": [
    {
      "id": "source-findorder",
      "name": "Build a feasible order with FIFO",
      "sourceName": "findOrder",
      "start": 54,
      "end": 121,
      "time": "O(V + E)",
      "space": "O(V + E)",
      "idea": "Keep a list of courses as their prerequisites disappear. The output length doubles as a cycle check.",
      "timeWhy": "The V courses are queued at most once each and E dependencies are added, counted and removed in linear scans.",
      "spaceWhy": "V adjacency lists contain E arcs. Incoming counts, ready queue and result each need at most V entries.",
      "note": "With three courses and only pair [1,0], FIFO emits 0 2 1. Practice asks for the smallest available label at every step and distinguishes an empty graph from impossibility. The local array of lists uses a GNU extension.",
      "steps": [
        "Turn each pair [course, prerequisite] into a prerequisite-to-course edge.",
        "Take the oldest available course and append it before releasing any successors.",
        "Return the order if its length equals V, otherwise return an empty vector."
      ]
    }
  ],
  "graph-safe-states-bfs": [
    {
      "id": "source-eventualsafenodes",
      "name": "Reverse edges and peel terminal states",
      "sourceName": "eventualSafeNodes",
      "start": 57,
      "end": 114,
      "time": "O(V + E + S log(S+1))",
      "space": "O(V + E)",
      "idea": "Treat a vertex as safe only when all its outgoing choices already lead to safe vertices.",
      "timeWhy": "Build the reverse graph once and process each arc at most once. This source also sorts S safe labels after the queue drains.",
      "spaceWhy": "The reverse graph stores V lists with E entries. Remaining outdegrees and queue occupancy are both bounded by V.",
      "note": "A single terminating branch is insufficient when another reaches a cycle. The final sort matters for complexity. Scanning a boolean result array in vertex order would avoid it.",
      "steps": [
        "Store predecessors for each vertex and count its outgoing arcs.",
        "Start from terminal vertices and decrement each predecessor’s remaining outgoing count.",
        "Queue predecessors that reach zero, then sort the collected safe vertices."
      ]
    }
  ],
  "graph-alien-dictionary": [
    {
      "id": "source-findorder",
      "name": "First differing letters and FIFO order",
      "sourceName": "findOrder",
      "start": 71,
      "end": 189,
      "time": "O(S + 26²)",
      "space": "O(L + 26²)",
      "idea": "For two consecutive words, only the first mismatching letters impose a precedence constraint.",
      "timeWhy": "With S total characters, scanning and copying adjacent words costs O(S). Duplicate-edge checks scan at most 26 neighbors per pair. The alphabet is fixed.",
      "spaceWhy": "The adjacency lists hold at most 26² arcs, plus letter flags and counts. The two copied words occupy up to O(L) for maximum word length L.",
      "note": "For zero words, words.size() − 1 wraps as an unsigned value and the loop accesses missing words. FIFO can return acb for ac, bc where practice requires abc. Practice also distinguishes EMPTY from IMPOSSIBLE.",
      "steps": [
        "Mark every appearing lowercase letter, including isolated ones.",
        "Compare adjacent words. Add one distinct constraint at the first mismatch, or reject a longer word before its prefix.",
        "Run FIFO Kahn elimination on present letters and reject if any remain."
      ]
    }
  ],
  "graph-dag-shortest": [
    {
      "id": "source-shortestpath",
      "name": "DFS order and DAG relaxation",
      "sourceName": "shortestPath",
      "start": 69,
      "end": 127,
      "time": "O(V + E)",
      "space": "O(V + E)",
      "idea": "When a vertex leaves the reverse-finish stack, all paths through earlier predecessors have already been considered.",
      "timeWhy": "One DFS inspects V vertices and E edges. The relaxation pass processes each reachable outgoing edge once, including negative edges.",
      "spaceWhy": "Weighted adjacency lists use O(V+E). Distances, marks, finishing order and recursive depth add O(V).",
      "note": "Requires a DAG. The original converts unreachable distances to −1, which is also a legal path cost. Its int sums can overflow. Practice uses wider distances and prints INF for unreachable vertices. The local array of lists uses a GNU extension.",
      "steps": [
        "Build weighted outgoing lists and push every vertex after its DFS descendants.",
        "Set the source distance at vertex 0 to zero and leave the rest at INT_MAX.",
        "Pop in topological order, skip unreachable vertices and relax all outgoing edges."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 48,
          "end": 66
        }
      ]
    }
  ],
  "graph-unit-shortest": [
    {
      "id": "source-shortestpath",
      "name": "BFS for unit edge weights",
      "sourceName": "shortestPath",
      "start": 53,
      "end": 98,
      "time": "O(V + E)",
      "space": "O(V + E)",
      "idea": "With equal edge costs, the first discovery of a vertex already gives its minimum hop count.",
      "timeWhy": "Building V lists and inserting 2E neighbor entries takes linear time. Each reached vertex is popped once and scans its list once.",
      "spaceWhy": "The function builds its own undirected graph. Marks, distances and the queue each hold at most V entries.",
      "note": "Vertices outside the source component keep −1. Variable weights would break the first-discovery rule. The original uses a GNU runtime-sized array for the adjacency lists.",
      "steps": [
        "Add both directions for each edge and initialize distances to −1.",
        "Give the source distance zero, mark it and queue it.",
        "Assign every unseen neighbor its parent’s distance plus one before enqueueing it."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-dijkstra-heap": [
    {
      "id": "source-dijkstra",
      "name": "Lazy min-heap Dijkstra",
      "sourceName": "dijkstra",
      "start": 60,
      "end": 123,
      "time": "O(V + E log(E+2))",
      "space": "O(V + E)",
      "idea": "Push a new entry for every improvement. Discard older, more expensive entries when they reach the top.",
      "timeWhy": "Initialize V lists and distances. With nonnegative edges, each settled vertex scans its list once. O(E+1) heap entries each take logarithmic work.",
      "spaceWhy": "The undirected graph holds 2E neighbor entries and V lists. The heap may hold several entries per vertex, up to O(E+1).",
      "note": "A direct edge costing 10⁹ equals the source sentinel, so the endpoint may never enter the heap. Larger valid totals also need wider storage. Practice uses 64-bit distances and INF. The local array of lists uses a GNU extension.",
      "steps": [
        "Start with (0, source) in a min-heap.",
        "Pop the cheapest pair and ignore it if its distance exceeds the recorded best.",
        "For every strict improvement update the distance and push a fresh pair."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-dijkstra-set": [
    {
      "id": "source-dijkstra",
      "name": "Dijkstra with an ordered set",
      "sourceName": "dijkstra",
      "start": 85,
      "end": 151,
      "time": "O(V + E log(V+1))",
      "space": "O(V + E)",
      "idea": "Erase the old distance-vertex pair before installing its better replacement. The set keeps one live entry per unsettled vertex.",
      "timeWhy": "Initialize V vertices and inspect at most 2E neighbor entries. Erase and insert each cost O(log(V+1)) because the set has at most V pairs.",
      "spaceWhy": "The graph is copied into adjacency lists using O(V+E). The ordered set and distances occupy O(V) extra space.",
      "note": "Nonnegative weights are required. The 10⁹ sentinel blocks legitimate routes of that cost or larger. Practice uses 64-bit distances with a separate unreachable marker. The local array of lists uses a GNU extension.",
      "steps": [
        "Insert the source with distance zero and take the smallest live pair.",
        "For a cheaper route, erase the previous finite pair using its old distance and vertex ID.",
        "Update the recorded distance, insert the new pair and repeat until the set empties."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-print-shortest-path": [
    {
      "id": "source-shortestpath",
      "name": "Dijkstra with a predecessor chain",
      "sourceName": "shortestPath",
      "start": 69,
      "end": 149,
      "time": "O(V + E log(E+2))",
      "space": "O(V + E)",
      "idea": "Remember which vertex last improved each distance. Following those parents backward reconstructs one shortest path.",
      "timeWhy": "Building lists and initializing parents cost O(V+E). Each strict improvement adds a heap entry. Reconstructing and reversing the path costs at most O(V).",
      "spaceWhy": "Lists and heap can contain O(E) edges or entries, with O(V) list headers, parents, distances and path labels.",
      "note": "Equal distances never replace a parent. Routes 1→3→4 with costs 1+9 and 1→2→4 with 9+1 tie. The source can choose the first, while practice requires the second. A total of 10⁹ also collides with the sentinel. The local array of lists uses a GNU extension.",
      "steps": [
        "Initialize every vertex as its own parent and start the heap at vertex 1.",
        "On each strict improvement, record the predecessor and enqueue the new distance.",
        "If V was reached, follow parents back to 1 and reverse the collected labels."
      ]
    }
  ],
  "graph-binary-maze": [
    {
      "id": "source-shortestpathbinarymatrix",
      "name": "Eight-direction binary maze BFS",
      "sourceName": "shortestPathBinaryMatrix",
      "start": 82,
      "end": 143,
      "time": "O(n²)",
      "space": "O(n²)",
      "idea": "Treat open cells as vertices with equal-cost moves. Count the starting cell as the first step.",
      "timeWhy": "An n by n board has n² cells. Each reached cell tests eight offsets and its first successful discovery is already shortest.",
      "spaceWhy": "The distance grid contains n² entries. The queue holds at most one pending record per open cell.",
      "note": "The source assumes a nonempty square board. A single open cell gives 1. Diagonal moves are allowed even when both adjacent orthogonal cells are blocked.",
      "steps": [
        "Reject either blocked endpoint. Seed the open top-left cell at distance one.",
        "Try the eight neighboring offsets, skipping the center, walls and out-of-range cells.",
        "Update shorter distances and return the destination value, or −1 if it stayed unreachable."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-min-effort": [
    {
      "id": "source-minimumeffortpath",
      "name": "Minimax Dijkstra for elevation changes",
      "sourceName": "minimumEffortPath",
      "start": 85,
      "end": 156,
      "time": "O(RC log(RC+1))",
      "space": "O(RC)",
      "idea": "Score a route by its largest jump. Extending a route cannot decrease that score, so the cheapest popped target is final.",
      "timeWhy": "There are RC cells and fewer than 4RC directed moves. Each successful improvement produces a logarithmic heap operation.",
      "spaceWhy": "The best-effort grid and all outstanding heap entries are linear in the number of cells.",
      "note": "For heights [0, 10⁹], the strict comparison against the initial 10⁹ prevents the only move. The source returns −1. Practice returns 10⁹. On the 3×3 example, 1→3→5→3→5 has effort 2.",
      "steps": [
        "Start at effort zero and pop the minimum-effort cell.",
        "For each neighbor, take the maximum of the current effort and the absolute height difference.",
        "Push strict improvements. Return the effort on the first target pop."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-cheapest-flights": [
    {
      "id": "source-findcheapestprice",
      "name": "Queue of improving flight routes",
      "sourceName": "findCheapestPrice",
      "start": 112,
      "end": 177,
      "time": "O(V + E + P + R)",
      "space": "O(V + E + Q)",
      "idea": "A queued route carries its own price and number of flights taken. A costlier route with fewer flights can still be useful.",
      "timeWhy": "For V cities and E flights, P counts queued records and R counts all outgoing edges scanned across their expansions. A city can be expanded many times in one layer. With maximum outdegree b, up to 1+b+…+b^(k+1) path prefixes exist.",
      "spaceWhy": "V lists hold E flights, with V best prices and Q pending records at the peak. Q can exceed V because repeated improvements stay queued.",
      "note": "The variable stops counts flights used. The budget permits k+1 flights. The source sentinel rejects costs of 10⁹ or more. Practice uses bounded Bellman–Ford, which reads only the previous layer for each round.",
      "steps": [
        "Queue the source with zero price and zero flights used.",
        "Skip expansion after k flights, while allowing a final edge from a record at depth k.",
        "Use the record’s saved price to improve each destination and queue its new route. Read the cheapest destination after draining the queue."
      ]
    }
  ],
  "graph-network-delay": [
    {
      "id": "source-networkdelaytime",
      "name": "Directed Dijkstra and the last arrival",
      "sourceName": "networkDelayTime",
      "start": 145,
      "end": 215,
      "time": "O(V + E log(E+2))",
      "space": "O(V + E)",
      "idea": "Compute the earliest arrival at every node. The last of those arrivals determines the total delay.",
      "timeWhy": "For V nodes and E directed links, setup and the final scan are linear. Each strict improvement causes a heap push and pop, with O(E+1) records in total.",
      "spaceWhy": "Weighted outgoing lists, V+1 distances and the heap require linear space in vertices and edges.",
      "note": "The source uses 1-based labels and assumes nonnegative weights. A single edge of cost 10⁹ can cause a false unreachable result because the int sentinel is also 10⁹.",
      "steps": [
        "Build one-way links and seed the signal source at time zero.",
        "Ignore stale heap entries and relax each outgoing travel time.",
        "Scan labels 1 through V. Return −1 on an unreachable node, otherwise return the maximum time."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-shortest-path-count": [
    {
      "id": "source-countpaths",
      "name": "Dijkstra with shortest-route counts",
      "sourceName": "countPaths",
      "start": 91,
      "end": 167,
      "time": "O(V + E log(E+2))",
      "space": "O(V + E)",
      "idea": "Track both the cheapest distance and how many paths attain it. Positive weights ensure all shortest predecessors finish first.",
      "timeWhy": "Each settled vertex scans its list once. Strict improvements take logarithmic heap work. Equal-cost arrivals only update a count in constant time.",
      "spaceWhy": "There are V distance and count entries, 2E adjacency entries and at most O(E+1) heap records.",
      "note": "The original adds counts in int without modulo. A chain of 36 diamonds has 2³⁶ shortest paths. Practice reduces counts modulo 1,000,000,007 and uses wide distances. The original 10⁹ sentinel can also stop propagation.",
      "steps": [
        "Give vertex 0 distance zero and one empty route.",
        "On a shorter path replace the destination count with the predecessor count and push the new distance.",
        "On a tie add the predecessor count without pushing again. Return the count for V−1."
      ]
    }
  ],
  "graph-min-multiplications": [
    {
      "id": "source-minsteps",
      "name": "BFS over multiplication residues",
      "sourceName": "minSteps",
      "start": 125,
      "end": 172,
      "time": "O(M(n+1))",
      "space": "O(M)",
      "idea": "Two products with the same residue have identical future moves. Keep only the shortest visit to each residue.",
      "timeWhy": "Initialize M = 1000 distances. Each of at most M reached residues tries all n multipliers once.",
      "spaceWhy": "One distance and at most one queued record are needed per residue. The M by n edge set is generated on demand.",
      "note": "The modulus here is 1000. In the original, cur * x is evaluated as int before the remainder. For 999 × 10⁹ this overflows. The reference widens the product first.",
      "steps": [
        "Return zero immediately for equal endpoints. Otherwise queue the start residue.",
        "For every multiplier compute the product modulo 1000 and improve the step count if possible.",
        "Return the target’s distance when popped, or −1 after the reachable residues run out."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-bellman-ford": [
    {
      "id": "source-bellmanford",
      "name": "Bellman–Ford with a final cycle check",
      "sourceName": "bellmanFord",
      "start": 122,
      "end": 166,
      "time": "O(V + VE)",
      "space": "O(V)",
      "idea": "After pass i, every best path using at most i edges has been considered. A further improvement after V−1 passes exposes a reachable negative cycle.",
      "timeWhy": "Initialize V distances, scan E edges in each of V−1 passes, then perform one extra scan. This source never stops a pass sequence early.",
      "spaceWhy": "Only the V distances and loop variables are allocated beyond the supplied edge list.",
      "note": "An unreachable negative cycle must be ignored. The original uses 10⁸ for infinity and returns {-1} on a reachable cycle. Practice uses wider sums, INF and NEGATIVE CYCLE to distinguish these outcomes.",
      "steps": [
        "Set the source distance to zero and all other entries to the sentinel.",
        "Relax every edge from a reachable tail for V−1 complete passes.",
        "Check for another improvement from a reachable tail. Return the cycle marker if one exists."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-floyd-warshall": [
    {
      "id": "source-floydwarshall",
      "name": "In-place Floyd–Warshall",
      "sourceName": "floydWarshall",
      "start": 153,
      "end": 178,
      "time": "O(n³)",
      "space": "O(1) extra",
      "idea": "After processing a via vertex, each entry accounts for paths that may use that vertex and any earlier ones internally.",
      "timeWhy": "There are n choices of intermediate vertex and n² ordered endpoint pairs for each choice. Every update is constant time.",
      "spaceWhy": "The caller’s n by n matrix is overwritten. Only indices and a constant sentinel are added.",
      "note": "The input must already be initialized and free of negative cycles. A real edge of weight 100,000,000 equals the original sentinel and is skipped as a leg. The reference uses wider distances and a distinct INF token.",
      "steps": [
        "Keep the intermediate vertex as the outermost loop.",
        "Skip pairs where either leg through the intermediate vertex is unreachable.",
        "Replace the current value when adding the two legs gives a smaller distance."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-city-threshold": [
    {
      "id": "source-findthecity",
      "name": "All-pairs distances and a threshold scan",
      "sourceName": "findTheCity",
      "start": 155,
      "end": 223,
      "time": "O(V³ + E)",
      "space": "O(V²)",
      "idea": "Compute the cheapest connection between every pair and choose the city whose reachable neighborhood is smallest.",
      "timeWhy": "Initialize a V by V matrix, insert E roads, perform V³ intermediate checks and scan V² final distances.",
      "spaceWhy": "The function builds one square distance matrix. Counting a city’s neighbors needs only scalar counters.",
      "note": "Counting self adds one to every city for nonnegative thresholds, so the winner is unchanged. The real risk is 10⁸ as infinity. A threshold that high can count disconnected cities, and the input permits thresholds beyond int.",
      "steps": [
        "Set self distances to zero and write each road in both directions.",
        "Run Floyd–Warshall and count each row’s entries at most the threshold.",
        "Scan labels upward and replace the answer on equal counts to keep the largest label."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-grid-parity-cost": [
    {
      "id": "source-mincost",
      "name": "Dijkstra over cell and parity",
      "sourceName": "minCost",
      "start": 43,
      "end": 119,
      "time": "O(RC log(RC+1))",
      "space": "O(RC)",
      "idea": "Arriving at the same cell on different parities changes future costs. Treat those arrivals as separate states.",
      "timeWhy": "An R by C board has 2RC states. Each has at most five outgoing actions. Nonnegative costs allow heap-based settlement with logarithmic updates.",
      "spaceWhy": "Two costs per cell and at most a constant number of successful edge updates per settled state give linear storage.",
      "note": "All four moves are allowed. For one row with penalties [9, 10⁹, 0], waiting first gives 1 + 9 + (2 + 9) + 3 = 24. Storing one distance per cell would discard the useful wait.",
      "steps": [
        "Start at the top left with cost 1 and odd parity. Flip parity after every action.",
        "Waiting pays the current penalty. Moving pays the destination entry cost plus the current penalty unless the direction is favored.",
        "Favor right or down on odd turns and left or up on even turns. Return the first destination cost popped."
      ],
      "editorialIndex": 1
    }
  ],
  "graph-mst-prim": [
    {
      "id": "source-spanningtree",
      "name": "Lazy Prim from vertex 0",
      "sourceName": "spanningTree",
      "start": 126,
      "end": 208,
      "time": "O(V + E log(E+2))",
      "space": "O(V + E)",
      "idea": "Grow one tree by taking the cheapest available edge across its boundary. A stale candidate is harmless once its endpoint has joined.",
      "timeWhy": "Build V lists with 2E entries. Each undirected edge is queued at most once, when the first endpoint joins. The heap and printed tree cost O(E log(E+2) + V).",
      "spaceWhy": "Local adjacency lists and heap use O(V+E). Visited flags and the chosen edge list require O(V).",
      "note": "On disconnected input the original returns only the weight of vertex 0’s component. It also prints the edges and accumulates in int. Practice requires a 64-bit total or IMPOSSIBLE if any vertex was missed.",
      "steps": [
        "Seed vertex 0 at cost zero with no parent.",
        "Skip already visited vertices. For a new one, add its edge weight and remember the parent edge.",
        "Push edges to unseen neighbors, then print the chosen edges and return the weight when the heap empties."
      ]
    }
  ],
  "graph-dsu-rank": [
    {
      "id": "source-disjointset",
      "name": "Disjoint sets by rank",
      "sourceName": "DisjointSet",
      "start": 137,
      "end": 189,
      "time": "O(n + q α(n)) amortized",
      "space": "O(n)",
      "idea": "Link the lower-rank root below the higher one and flatten paths during lookup. Rank bounds tree height even after compression.",
      "timeWhy": "Construction sets up n+1 singletons. Across q find or union calls, union by rank with compression costs O(q α(n)) amortized, where α is the inverse Ackermann function.",
      "spaceWhy": "Parent and rank each have n+1 entries. Equal-rank merges at least double the size needed for a rank increase, bounding recursive depth by O(log(n+1)).",
      "note": "Compare roots to test connectivity. Rank is neither the number of members nor necessarily the current height after compression. The class includes slot n while practice uses 0 through n−1.",
      "steps": [
        "Initialize every node as its own parent with rank zero.",
        "Find both roots recursively and rewrite every visited parent to the root.",
        "Ignore equal roots. Attach by rank and increment the surviving rank only when both ranks were equal."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "findUltimateParent",
          "start": 156,
          "end": 163
        },
        {
          "name": "unionByRank",
          "start": 167,
          "end": 188
        }
      ],
      "editorialIndex": 1
    }
  ],
  "graph-dsu-size": [
    {
      "id": "source-disjointset",
      "name": "Disjoint sets by size",
      "sourceName": "DisjointSet",
      "start": 138,
      "end": 190,
      "time": "O(n + q α(n)) amortized",
      "space": "O(n)",
      "idea": "Attach the smaller component to the larger and update only the winning root’s size.",
      "timeWhy": "Creating n+1 singletons is linear. Path compression and size-based linking give O(q α(n)) amortized for q operations, with α the inverse Ackermann function.",
      "spaceWhy": "Parent and size use O(n). Before compression a node’s depth can increase only when its component at least doubles, so recursive lookup uses O(log(n+1)) stack.",
      "note": "The original size vector is private and there is no public size query. To support S x the practice implementation reads the size at the representative. A non-root may hold a stale size.",
      "steps": [
        "Initialize singleton roots with size one.",
        "Compress both endpoints to their roots and stop if they already match.",
        "Link the smaller root under the larger and add its size to the new root."
      ],
      "sourceKind": "structure",
      "memberOperations": [
        {
          "name": "findUltimateParent",
          "start": 157,
          "end": 164
        },
        {
          "name": "unionBySize",
          "start": 168,
          "end": 189
        }
      ]
    }
  ],
  "graph-mst-kruskal": [
    {
      "id": "source-kruskalsmst",
      "name": "Kruskal by sorted edge weight",
      "sourceName": "kruskalsMST",
      "start": 80,
      "end": 118,
      "time": "O(V + E log(E+2) + E α(V))",
      "space": "O(V + E)",
      "idea": "At each step choose the cheapest edge that joins two distinct components. DSU makes that test cheap.",
      "timeWhy": "Initialize V sets, sort E copied edges and scan them once. Finds and unions cost O(E α(V)) amortized, where α is the inverse Ackermann function.",
      "spaceWhy": "The sorted edge copy occupies O(E). DSU and the selected forest use O(V), including the output edges stored before printing.",
      "note": "The source prints selected edges and returns an int forest weight even on disconnected input. Arena checks for V−1 accepted edges and reports IMPOSSIBLE if a spanning tree cannot be formed. The two helpers belong to DisjointSet. Open the full file for its constructor and fields.",
      "steps": [
        "Copy the edges into weight-first pairs and sort them.",
        "Skip an edge when its endpoints already share a root.",
        "Otherwise add its weight, save the edge and merge the two sets."
      ],
      "helpers": [
        {
          "name": "findParent",
          "start": 51,
          "end": 57
        },
        {
          "name": "unionBySize",
          "start": 59,
          "end": 77
        }
      ]
    }
  ],
  "graph-provinces-dsu": [
    {
      "id": "source-findcirclenum",
      "name": "Union every connected city pair",
      "sourceName": "findCircleNum",
      "start": 71,
      "end": 99,
      "time": "O(n² + m α(n))",
      "space": "O(n)",
      "idea": "A province corresponds to one surviving representative after uniting every directly connected pair.",
      "timeWhy": "Scan n² matrix entries. For m undirected connections the symmetric matrix causes 2m union attempts. Compressed finds have inverse-Ackermann amortized cost α(n).",
      "spaceWhy": "Only the two n-entry DSU vectors and recursive find frames are additional. The caller already owns the matrix.",
      "note": "A symmetric pair is processed twice. The second union has no effect because both endpoints have the same root. The reference visits only the upper triangle. The two helpers belong to DisjointSet. Open the full file for its constructor and fields.",
      "steps": [
        "Start each city as a separate component.",
        "Visit all off-diagonal ones and union the corresponding cities by size.",
        "Count indices whose representative equals the index itself."
      ],
      "helpers": [
        {
          "name": "findParent",
          "start": 42,
          "end": 48
        },
        {
          "name": "unionBySize",
          "start": 50,
          "end": 68
        }
      ]
    }
  ],
  "graph-network-connect-operations": [
    {
      "id": "source-makeconnected",
      "name": "Count spare cables with DSU",
      "sourceName": "makeConnected",
      "start": 75,
      "end": 109,
      "time": "O((V + E) α(V)) amortized",
      "space": "O(V)",
      "idea": "Every edge within an existing component is a spare cable. Connecting C components requires exactly C−1 such cables.",
      "timeWhy": "Build V singleton sets, process E cables and count roots. Compressed finds and size-based unions use inverse-Ackermann amortized time α(V).",
      "spaceWhy": "Parent and size arrays each contain V entries. The supplied cable list is scanned directly without constructing adjacency lists.",
      "note": "A spare edge closes a cycle, so moving it preserves connectivity within its original component. A connected network needs zero moves even if it contains many spare cables. The two helpers belong to DisjointSet. Open the full file for its constructor and fields.",
      "steps": [
        "Reject fewer than V−1 cables immediately.",
        "Merge endpoints in different sets and count edges within the same set as spare.",
        "Count the remaining roots and return components minus one if enough cables can be moved, otherwise −1."
      ],
      "helpers": [
        {
          "name": "findParent",
          "start": 46,
          "end": 52
        },
        {
          "name": "unionBySize",
          "start": 54,
          "end": 72
        }
      ],
      "editorialIndex": 1
    }
  ],
  "graph-accounts-merge": [
    {
      "id": "source-accountsmerge",
      "name": "Hash email owners and merge accounts",
      "sourceName": "accountsMerge",
      "start": 80,
      "end": 140,
      "time": "O(N + T(L + α(N)) + UL log(U+1)) expected",
      "space": "O(N + UL)",
      "idea": "A repeated email gives evidence that two accounts belong together. Connecting each occurrence to its first owner also handles transitive matches.",
      "timeWhy": "For N accounts, T email occurrences and U unique emails of maximum length L, hashing reads O(L) characters on average and DSU work costs α(N) amortized. Group sorting uses at most O(U log(U+1)) string comparisons. Heavy collisions can make lookup O(UL) each.",
      "spaceWhy": "DSU state and group headers cost O(N). Keys and grouped email copies take O(UL) characters excluding returned rows.",
      "note": "Equal names alone never merge accounts. This source sorts emails inside each row and emits rows by root index. Practice sorts complete rows too. Every input account needs at least one email and consistent names across a component. The two helpers belong to DisjointSet. Open the full file for its constructor and fields.",
      "steps": [
        "Remember the first account for each email and union later owners with it.",
        "After all unions, place every unique email into its owner’s final root group.",
        "Sort each nonempty group, prepend its root’s name and emit the row."
      ],
      "helpers": [
        {
          "name": "findParent",
          "start": 51,
          "end": 57
        },
        {
          "name": "unionBySize",
          "start": 59,
          "end": 77
        }
      ]
    }
  ],
  "graph-islands-dynamic": [
    {
      "id": "source-numofislands",
      "name": "Incremental islands with DSU",
      "sourceName": "numOfIslands",
      "start": 78,
      "end": 135,
      "time": "O(RC + q α(RC)) amortized",
      "space": "O(RC) + O(q) output",
      "idea": "Adding a land cell starts one component. Every successful join with a different neighbor component removes one.",
      "timeWhy": "Initialize all RC cells. Each of q updates checks up to four neighbors. Size-based unions with compression cost α(RC) amortized per operation.",
      "spaceWhy": "The land mask, parent and size arrays hold RC entries each. The answer additionally records one count per update.",
      "note": "Adding the center of a plus shape can turn four islands into one. Adding that same cell again changes nothing. Checking roots prevents double subtraction when two neighbors already belong together. The two helpers belong to DisjointSet. Open the full file for its constructor and fields.",
      "steps": [
        "Map row and column to row × C + column. Repeat the previous count if the cell is already land.",
        "Activate a new cell and increment the island count.",
        "For each four-way land neighbor, merge only distinct roots and decrement once for each successful merge. Save the count."
      ],
      "helpers": [
        {
          "name": "findParent",
          "start": 49,
          "end": 55
        },
        {
          "name": "unionBySize",
          "start": 57,
          "end": 75
        }
      ],
      "editorialIndex": 1
    }
  ],
  "graph-largest-island": [
    {
      "id": "source-largestisland",
      "name": "Combine unique roots around a zero",
      "sourceName": "largestIsland",
      "start": 71,
      "end": 155,
      "time": "O(n² α(n²)) amortized",
      "space": "O(n²)",
      "idea": "After labeling existing islands, evaluate each possible flip by summing the sizes of distinct components touching that zero.",
      "timeWhy": "On an n by n grid each cell performs a bounded number of DSU operations with inverse-Ackermann amortized cost. The local ordered set never exceeds four elements.",
      "spaceWhy": "The DSU has n² parent and size entries. The temporary set is bounded by four roots regardless of island size.",
      "note": "A ring of eight land cells around a center zero contributes eight only once, giving 9. On all water the best flip still creates an island of size 1. The two helpers belong to DisjointSet. Open the full file for its constructor and fields.",
      "steps": [
        "Join adjacent land cells and count the original ones.",
        "Return n² immediately for an all-land board. Otherwise inspect the four neighbors of every zero.",
        "Insert land representatives into a set and add their sizes to one for the new cell. Keep the largest result."
      ],
      "helpers": [
        {
          "name": "findParent",
          "start": 42,
          "end": 48
        },
        {
          "name": "unionBySize",
          "start": 50,
          "end": 68
        }
      ],
      "editorialIndex": 1
    }
  ],
  "graph-remove-stones": [
    {
      "id": "source-removestones",
      "name": "Offset row and column nodes",
      "sourceName": "removeStones",
      "start": 84,
      "end": 126,
      "time": "O(D + N α(D)) expected",
      "space": "O(D + N)",
      "idea": "Represent each stone as an edge between its row and its column. Every connected group must leave one stone behind.",
      "timeWhy": "For N stones, D = maxRow + maxColumn + 2 sets are initialized. About N unions and up to 2N root checks cost inverse-Ackermann amortized time. Hash operations are expected constant time and can degrade to quadratic total.",
      "spaceWhy": "Two D-length integer arrays dominate sparse inputs. The used-node hash table holds at most 2N entries.",
      "note": "A single stone at (10⁹, 10⁹) can require roughly 16 GB for the two 32-bit arrays. The reference compresses only observed labels so sparse coordinates remain practical. The two helpers belong to DisjointSet. Open the full file for its constructor and fields.",
      "steps": [
        "Find the largest labels and shift every column by maxRow + 1 so row and column IDs cannot collide.",
        "Union the two IDs for each stone and record both as used.",
        "Count roots among used IDs only, then subtract that count from the number of stones."
      ],
      "helpers": [
        {
          "name": "findParent",
          "start": 54,
          "end": 61
        },
        {
          "name": "unionBySize",
          "start": 63,
          "end": 81
        }
      ]
    }
  ],
  "graph-swim-rising-water": [
    {
      "id": "source-swiminwater",
      "name": "Activate cells in elevation order",
      "sourceName": "swimInWater",
      "start": 72,
      "end": 134,
      "time": "O(n² log(n²+1))",
      "space": "O(n²)",
      "idea": "Process elevations from lowest to highest. The first level connecting both corners is the smallest feasible water level.",
      "timeWhy": "Sort n² elevation-coordinate records. Each activation checks at most four neighbors and performs near-constant amortized DSU work, so sorting dominates.",
      "spaceWhy": "The sorted records, active grid and DSU arrays each scale with the n² cells.",
      "note": "Equal heights can be processed one at a time because the reported elevation stays the same. For one cell the answer is its own elevation. The original assumes a nonempty square grid. The two helpers belong to DisjointSet. Open the full file for its constructor and fields.",
      "steps": [
        "Sort all cells by elevation and begin with no active cells.",
        "Activate the next cell and unite it with active orthogonal neighbors.",
        "Check the corner representatives after each activation and return the current elevation as soon as they agree."
      ],
      "helpers": [
        {
          "name": "findParent",
          "start": 43,
          "end": 49
        },
        {
          "name": "unionBySize",
          "start": 51,
          "end": 69
        }
      ],
      "editorialIndex": 1
    }
  ],
  "graph-kosaraju": [
    {
      "id": "source-kosaraju",
      "name": "Kosaraju with two recursive passes",
      "sourceName": "kosaraju",
      "start": 74,
      "end": 121,
      "time": "O(V + E)",
      "space": "O(V + E)",
      "idea": "The last finishing component in the original search can be isolated by following reversed arcs first. Repeat in decreasing finish order.",
      "timeWhy": "Construct both graphs, visit every vertex twice and inspect each directed edge once per DFS pass. Resetting the marks adds O(V).",
      "spaceWhy": "The source stores both directions as separate lists, plus V marks, a finish stack and up to V recursive calls.",
      "note": "A one-way edge between cycles cannot make them mutually reachable. The source uses runtime-sized arrays of lists and recursive DFS. The practice version uses portable storage and iterative traversal for long chains.",
      "steps": [
        "Build the graph and its transpose. Push each vertex only after exploring its outgoing arcs.",
        "Clear the marks and pop vertices in reverse finish order.",
        "For each unseen popped vertex, traverse the transpose and increment the strongly connected component count once."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 43,
          "end": 59
        },
        {
          "name": "dfsReverse",
          "start": 61,
          "end": 72
        }
      ]
    }
  ],
  "graph-bridges": [
    {
      "id": "source-criticalconnections",
      "name": "Bridge test from root 0",
      "sourceName": "criticalConnections",
      "start": 98,
      "end": 123,
      "time": "O(V + E)",
      "space": "O(V + E)",
      "idea": "A DFS tree edge is a bridge when the child subtree cannot reach its parent or an earlier ancestor by another route.",
      "timeWhy": "The function builds lists for all V vertices and E edges. DFS inspects the component of 0 only. List construction already costs O(V+E).",
      "spaceWhy": "The copied graph, discovery times, low links, visited flags and at most V active calls give O(V+E) space.",
      "note": "The original assumes vertex 0 exists, misses disconnected components and skips every edge to the parent. Two parallel edges can be reported as a bridge. Practice uses edge IDs, tin for back edges, all roots and sorted endpoint pairs.",
      "steps": [
        "Start DFS at 0 and initialize discovery and low times from the global timer.",
        "After exploring a child, propagate its low value and record the edge if low[child] > tin[parent].",
        "For a visited non-parent neighbor the source uses low[neighbor]. Compare this with the reference’s discovery-time update."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 65,
          "end": 96
        }
      ]
    }
  ],
  "graph-articulation-points": [
    {
      "id": "source-articulationpoints",
      "name": "Articulation points in a DFS forest",
      "sourceName": "articulationPoints",
      "start": 125,
      "end": 158,
      "time": "O(V + E)",
      "space": "O(V)",
      "idea": "Removing a non-root cuts off a child subtree when that subtree has no edge to a strict ancestor. A DFS root needs two independent child subtrees.",
      "timeWhy": "Every vertex starts once across the forest and at most 2E adjacency entries are examined. A final V-length scan emits labels in order.",
      "spaceWhy": "The caller supplies adjacency lists. Four V-length arrays and up to V recursive frames form the working storage.",
      "note": "Equality matters here because a path back to the vertex being removed will disappear too. The global timer lives outside the excerpt. The reference uses explicit frames and skips the incoming edge by ID for parallel edges.",
      "steps": [
        "At each unseen root start DFS and assign discovery and low times.",
        "Propagate child low values. Mark a non-root if a child has low[child] ≥ tin[node]. Use discovery times for visited neighbors.",
        "Mark a root only for more than one DFS child. Collect marked labels or return −1 when none qualify."
      ],
      "helpers": [
        {
          "name": "dfs",
          "start": 74,
          "end": 123
        }
      ]
    }
  ],
  "dp-frog-jump-k": [
    {
      "id": "source-solve",
      "name": "Top-down memoization",
      "sourceName": "solve",
      "start": 19,
      "end": 40,
      "idea": "Cache the result of E(i), least energy to reach stone i so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: E(0)=0.",
        "For an uncached state apply: Minimize E(i−d)+abs(h[i]−h[i−d]) over valid 1≤d≤k.",
        "Store the returned value, then read E(n−1)."
      ],
      "time": "O(nk)",
      "space": "O(n)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(nk) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n), with an additional O(n) recursion stack.",
      "note": "The source scans all k jump lengths, even those that reach before index zero. Positive k and nonempty input are assumed; int cost can overflow. Pass the last stone index and a caller-initialized −1 vector.",
      "editorialIndex": 0
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 46,
      "end": 72,
      "idea": "Compute E(i), least energy to reach stone i in dependency order using a full table.",
      "steps": [
        "Initialize base entries: E(0)=0.",
        "Fill in this order: Increasing stone index. Apply Minimize E(i−d)+abs(h[i]−h[i−d]) over valid 1≤d≤k.",
        "Read the result: E(n−1)."
      ],
      "time": "O(nk)",
      "space": "O(n)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(nk).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n); no recursion stack.",
      "note": "The source scans all k jump lengths, even those that reach before index zero. Positive k and nonempty input are assumed; int cost can overflow.",
      "editorialIndex": 1
    }
  ],
  "dp-max-nonadjacent": [
    {
      "id": "source-solve",
      "name": "Top-down memoization",
      "sourceName": "solve",
      "start": 21,
      "end": 36,
      "idea": "Cache the result of B(i), best nonadjacent sum of prefix ending at i so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: B(−1)=0; source B(0)=a[0].",
        "For an uncached state apply: B(i)=max(B(i−1),a[i]+B(i−2)).",
        "Store the returned value, then read B(n−1)."
      ],
      "time": "O(n) when cached; O(2^n) worst-case upper bound",
      "space": "O(n)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n) when every computed state is cached. A collision with the unset marker may invalidate the usual polynomial time bound.",
      "spaceWhy": "The cache takes O(n), with an additional O(n) recursion stack.",
      "note": "Empty input is unsafe. The first item is forced for a singleton, unlike the reference which permits an empty selection; for example [−5,−1,10] returns 5 instead of 10. Signed sums can overflow. Pass the last item index and a caller-initialized −1 vector. A valid state of −1 equals the cache marker. Repeated calls can recompute such prefixes; all −1 input can cause exponential work.",
      "editorialIndex": 0
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 42,
      "end": 63,
      "idea": "Compute B(i), best nonadjacent sum of prefix ending at i in dependency order using a full table.",
      "steps": [
        "Initialize base entries: B(−1)=0; source B(0)=a[0].",
        "Fill in this order: Increasing prefix length. Apply B(i)=max(B(i−1),a[i]+B(i−2)).",
        "Read the result: B(n−1)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n); no recursion stack.",
      "note": "Empty input is unsafe. The first item is forced for a singleton, unlike the reference which permits an empty selection; for example [−5,−1,10] returns 5 instead of 10. Signed sums can overflow.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Rolling scalar DP",
      "sourceName": "spaceOptimized",
      "start": 69,
      "end": 92,
      "idea": "Reduce stored states for B(i), best nonadjacent sum of prefix ending at i without changing the recurrence.",
      "steps": [
        "Initialize retained base values: B(−1)=0; source B(0)=a[0].",
        "Apply B(i)=max(B(i−1),a[i]+B(i−2)). Read both previous values before shifting the rolling scalars.",
        "Return B(n−1) after the last layer."
      ],
      "time": "O(n)",
      "space": "O(1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n).",
      "spaceWhy": "A fixed number of scalar variables. Total auxiliary space is O(1).",
      "note": "Empty input is unsafe. The first item is forced for a singleton, unlike the reference which permits an empty selection; for example [−5,−1,10] returns 5 instead of 10. Signed sums can overflow.",
      "editorialIndex": 2
    }
  ],
  "dp-house-robber-2": [
    {
      "id": "source-houserobber2",
      "name": "Two linear rolling DPs",
      "sourceName": "houseRobber2",
      "start": 47,
      "end": 59,
      "idea": "Maintain Linear nonadjacent prefix optimum on each of two circular ranges.",
      "steps": [
        "Initialize the state: Start both rolling sums at zero.",
        "Scan [0,n−2] and [1,n−1] separately. Compare excluding current item with taking it plus the optimum two positions earlier.",
        "Return Maximum of both linear runs."
      ],
      "time": "O(n)",
      "space": "O(1)",
      "timeWhy": "The state updates and all required preprocessing cost O(n). Each of the two linear passes uses at most n−1 updates.",
      "spaceWhy": "The retained values, helper arrays and any reconstruction storage take O(1).",
      "note": "The singleton branch returns a[0], even if negative; empty input returns zero. Signed int sums can overflow.",
      "editorialIndex": 2,
      "helpers": [
        {
          "name": "robLinear",
          "start": 24,
          "end": 45
        }
      ]
    }
  ],
  "dp-ninjas-training": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 51,
      "end": 54,
      "idea": "Explore the recurrence directly for F(day,last), best score through day with activity last forbidden.",
      "steps": [
        "Handle terminal states: Day zero: maximum of activities not equal to last.",
        "Recursively apply: Choose one of three activities other than last; add its score to F(day−1,activity).",
        "Return F(n−1,3), with no final restriction; overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. The first choice has three activities, then at most two choices per remaining day.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Nonempty three-column scores expected; signed int totals can overflow.",
      "helpers": [
        {
          "name": "solve",
          "start": 21,
          "end": 49
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 95,
      "end": 100,
      "idea": "Cache the result of F(day,last), best score through day with activity last forbidden so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Day zero: maximum of activities not equal to last.",
        "For an uncached state apply: Choose one of three activities other than last; add its score to F(day−1,activity).",
        "Store the returned value, then read F(n−1,3), with no final restriction."
      ],
      "time": "O(n) when cached; O(2^n) worst-case upper bound",
      "space": "O(n)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n) when every computed state is cached. A collision with the unset marker may invalidate the usual polynomial time bound.",
      "spaceWhy": "The cache takes O(n), with an additional O(n) recursion stack.",
      "note": "Nonempty three-column scores expected; signed int totals can overflow. A valid score of −1 equals the cache marker. Signed inputs can cause repeated evaluations and exponential recursion.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 60,
          "end": 93
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 106,
      "end": 137,
      "idea": "Compute F(day,last), best score through day with activity last forbidden in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Day zero: maximum of activities not equal to last.",
        "Fill in this order: Increasing day, last=0,1,2,3. Apply Choose one of three activities other than last; add its score to F(day−1,activity).",
        "Read the result: F(n−1,3), with no final restriction."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n); no recursion stack.",
      "note": "Nonempty three-column scores expected; signed int totals can overflow.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Fixed four-state rolling DP",
      "sourceName": "spaceOptimized",
      "start": 143,
      "end": 178,
      "idea": "Reduce stored states for F(day,last), best score through day with activity last forbidden without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Day zero: maximum of activities not equal to last.",
        "Apply Choose one of three activities other than last; add its score to F(day−1,activity). Each day needs only four previous-day scores, then replace that array.",
        "Return F(n−1,3), with no final restriction after the last layer."
      ],
      "time": "O(n)",
      "space": "O(1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n).",
      "spaceWhy": "Two arrays of four entries. Total auxiliary space is O(1).",
      "note": "Nonempty three-column scores expected; signed int totals can overflow.",
      "editorialIndex": 2
    }
  ],
  "dp-unique-paths": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 36,
      "end": 39,
      "idea": "Explore the recurrence directly for F(r,c), paths from origin to cell (r,c).",
      "steps": [
        "Handle terminal states: First row and column each have one path.",
        "Recursively apply: F(r,c)=F(r−1,c)+F(r,c−1).",
        "Return Bottom-right count; overlapping states are evaluated again."
      ],
      "time": "O(2^(R+C))",
      "space": "O(R+C)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^(R+C)) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(R+C).",
      "note": "Positive dimensions assumed. Counts use signed int without a modulus. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "helpers": [
        {
          "name": "solve",
          "start": 22,
          "end": 34
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 65,
      "end": 70,
      "idea": "Cache the result of F(r,c), paths from origin to cell (r,c) so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: First row and column each have one path.",
        "For an uncached state apply: F(r,c)=F(r−1,c)+F(r,c−1).",
        "Store the returned value, then read Bottom-right count."
      ],
      "time": "O(RC)",
      "space": "O(RC)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(RC) when every computed state is cached.",
      "spaceWhy": "The cache takes O(RC), with an additional O(R+C) recursion stack.",
      "note": "Positive dimensions assumed. Counts use signed int without a modulus. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 47,
          "end": 63
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 78,
      "end": 101,
      "idea": "Compute F(r,c), paths from origin to cell (r,c) in dependency order using a full table.",
      "steps": [
        "Initialize base entries: First row and column each have one path.",
        "Fill in this order: Rows top to bottom, columns left to right. Apply F(r,c)=F(r−1,c)+F(r,c−1).",
        "Read the result: Bottom-right count."
      ],
      "time": "O(RC)",
      "space": "O(RC)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(RC).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(RC); no recursion stack.",
      "note": "Positive dimensions assumed. Counts use signed int without a modulus. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized2n",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized2N",
      "start": 109,
      "end": 128,
      "idea": "Reduce stored states for F(r,c), paths from origin to cell (r,c) without changing the recurrence.",
      "steps": [
        "Initialize retained base values: First row and column each have one path.",
        "Apply F(r,c)=F(r−1,c)+F(r,c−1). Use previous row for above and current row for the left neighbor; replace previous row after each row.",
        "Return Bottom-right count after the last layer."
      ],
      "time": "O(RC)",
      "space": "O(C)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(RC).",
      "spaceWhy": "Two vectors of C entries. Total auxiliary space is O(C).",
      "note": "Positive dimensions assumed. Counts use signed int without a modulus. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range."
    },
    {
      "id": "source-spaceoptimizedn",
      "name": "One-array DP",
      "sourceName": "spaceOptimizedN",
      "start": 136,
      "end": 151,
      "idea": "Reduce stored states for F(r,c), paths from origin to cell (r,c) without changing the recurrence.",
      "steps": [
        "Initialize retained base values: First row and column each have one path.",
        "Apply F(r,c)=F(r−1,c)+F(r,c−1). Visit capacities or columns in ascending order; the current left entry is intentionally reused.",
        "Return Bottom-right count after the last layer."
      ],
      "time": "O(RC)",
      "space": "O(C)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(RC).",
      "spaceWhy": "One vector of the retained state dimension. Total auxiliary space is O(C).",
      "note": "Positive dimensions assumed. Counts use signed int without a modulus. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 2
    }
  ],
  "dp-unique-paths-obstacles": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 42,
      "end": 48,
      "idea": "Explore the recurrence directly for F(r,c), valid paths avoiding blocked cells.",
      "steps": [
        "Handle terminal states: Blocked cell counts zero; origin counts one if open.",
        "Recursively apply: For open cells add paths from above and left.",
        "Return Bottom-right path count; overlapping states are evaluated again."
      ],
      "time": "O(2^(R+C))",
      "space": "O(R+C)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^(R+C)) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(R+C).",
      "note": "Obstacle is represented by 1. Nonempty grid assumed; no modulus, so large counts overflow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "helpers": [
        {
          "name": "solve",
          "start": 25,
          "end": 40
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 78,
      "end": 86,
      "idea": "Cache the result of F(r,c), valid paths avoiding blocked cells so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Blocked cell counts zero; origin counts one if open.",
        "For an uncached state apply: For open cells add paths from above and left.",
        "Store the returned value, then read Bottom-right path count."
      ],
      "time": "O(RC)",
      "space": "O(RC)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(RC) when every computed state is cached.",
      "spaceWhy": "The cache takes O(RC), with an additional O(R+C) recursion stack.",
      "note": "Obstacle is represented by 1. Nonempty grid assumed; no modulus, so large counts overflow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 56,
          "end": 76
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 94,
      "end": 141,
      "idea": "Compute F(r,c), valid paths avoiding blocked cells in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Blocked cell counts zero; origin counts one if open.",
        "Fill in this order: Top to bottom, left to right. Apply For open cells add paths from above and left.",
        "Read the result: Bottom-right path count."
      ],
      "time": "O(RC)",
      "space": "O(RC)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(RC).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(RC); no recursion stack.",
      "note": "Obstacle is represented by 1. Nonempty grid assumed; no modulus, so large counts overflow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row obstacle DP",
      "sourceName": "spaceOptimized",
      "start": 149,
      "end": 193,
      "idea": "Reduce stored states for F(r,c), valid paths avoiding blocked cells without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Blocked cell counts zero; origin counts one if open.",
        "Apply For open cells add paths from above and left. Reset blocked cells to zero; read above from prior row and left from current row.",
        "Return Bottom-right path count after the last layer."
      ],
      "time": "O(RC)",
      "space": "O(C)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(RC).",
      "spaceWhy": "Two vectors of C entries. Total auxiliary space is O(C).",
      "note": "Obstacle is represented by 1. Nonempty grid assumed; no modulus, so large counts overflow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range."
    }
  ],
  "dp-minimum-path-sum": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 36,
      "end": 42,
      "idea": "Explore the recurrence directly for F(r,c), minimum path cost from origin to cell.",
      "steps": [
        "Handle terminal states: Origin cost is grid[0][0]; invalid predecessors have INT_MAX.",
        "Recursively apply: Add current weight to min(above,left).",
        "Return Bottom-right minimum; overlapping states are evaluated again."
      ],
      "time": "O(2^(R+C))",
      "space": "O(R+C)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^(R+C)) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(R+C).",
      "note": "Nonempty grid assumed. int arithmetic and finite invalid-cost sentinel require representable sums.",
      "helpers": [
        {
          "name": "solve",
          "start": 22,
          "end": 34
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 69,
      "end": 77,
      "idea": "Cache the result of F(r,c), minimum path cost from origin to cell so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Origin cost is grid[0][0]; invalid predecessors have INT_MAX.",
        "For an uncached state apply: Add current weight to min(above,left).",
        "Store the returned value, then read Bottom-right minimum."
      ],
      "time": "O(RC) when cached; O(2^(R+C)) worst-case upper bound",
      "space": "O(RC)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(RC) when every computed state is cached. A collision with the unset marker may invalidate the usual polynomial time bound.",
      "spaceWhy": "The cache takes O(RC), with an additional O(R+C) recursion stack.",
      "note": "Nonempty grid assumed. int arithmetic and finite invalid-cost sentinel require representable sums. A valid path cost of −1 equals the memo marker, so signed inputs can cause repeated evaluations and exponential recursion.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 50,
          "end": 67
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 85,
      "end": 120,
      "idea": "Compute F(r,c), minimum path cost from origin to cell in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Origin cost is grid[0][0]; invalid predecessors have INT_MAX.",
        "Fill in this order: Top to bottom, left to right. Apply Add current weight to min(above,left).",
        "Read the result: Bottom-right minimum."
      ],
      "time": "O(RC)",
      "space": "O(RC)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(RC).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(RC); no recursion stack.",
      "note": "Nonempty grid assumed. int arithmetic and finite invalid-cost sentinel require representable sums.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row path-cost DP",
      "sourceName": "spaceOptimized",
      "start": 128,
      "end": 162,
      "idea": "Reduce stored states for F(r,c), minimum path cost from origin to cell without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Origin cost is grid[0][0]; invalid predecessors have INT_MAX.",
        "Apply Add current weight to min(above,left). Use prior row for the above cost, current row for the left cost, with boundary checks.",
        "Return Bottom-right minimum after the last layer."
      ],
      "time": "O(RC)",
      "space": "O(C)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(RC).",
      "spaceWhy": "Two vectors of C entries. Total auxiliary space is O(C).",
      "note": "Nonempty grid assumed. int arithmetic and finite invalid-cost sentinel require representable sums."
    }
  ],
  "dp-triangle-minimum-path": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 36,
      "end": 41,
      "idea": "Explore the recurrence directly for F(r,c), minimum cost from triangle cell to base.",
      "steps": [
        "Handle terminal states: Bottom row values are the base.",
        "Recursively apply: F(r,c)=a[r][c]+min(F(r+1,c),F(r+1,c+1)).",
        "Return F(0,0); overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Nonempty triangular shape expected. Signed sums can overflow; one-row update must run left to right to retain old right neighbor.",
      "helpers": [
        {
          "name": "solve",
          "start": 22,
          "end": 34
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 70,
      "end": 77,
      "idea": "Cache the result of F(r,c), minimum cost from triangle cell to base so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Bottom row values are the base.",
        "For an uncached state apply: F(r,c)=a[r][c]+min(F(r+1,c),F(r+1,c+1)).",
        "Store the returned value, then read F(0,0)."
      ],
      "time": "O(n²) when cached; O(2^n) worst-case upper bound",
      "space": "O(n²)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n²) when every computed state is cached. A collision with the unset marker may invalidate the usual polynomial time bound.",
      "spaceWhy": "The cache takes O(n²), with an additional O(n) recursion stack.",
      "note": "Nonempty triangular shape expected. Signed sums can overflow; one-row update must run left to right to retain old right neighbor. INT_MAX is both an unset marker and a possible exact path cost, so such states can be recomputed.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 49,
          "end": 68
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 85,
      "end": 113,
      "idea": "Compute F(r,c), minimum cost from triangle cell to base in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Bottom row values are the base.",
        "Fill in this order: Bottom row upward; valid c=0..r. Apply F(r,c)=a[r][c]+min(F(r+1,c),F(r+1,c+1)).",
        "Read the result: F(0,0)."
      ],
      "time": "O(n²)",
      "space": "O(n²)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n²).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n²); no recursion stack.",
      "note": "Nonempty triangular shape expected. Signed sums can overflow; one-row update must run left to right to retain old right neighbor.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized1",
      "name": "Two-row triangle DP",
      "sourceName": "spaceOptimized1",
      "start": 120,
      "end": 152,
      "idea": "Reduce stored states for F(r,c), minimum cost from triangle cell to base without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Bottom row values are the base.",
        "Apply F(r,c)=a[r][c]+min(F(r+1,c),F(r+1,c+1)). Read both children from the lower row and replace it after the upper row is complete.",
        "Return F(0,0) after the last layer."
      ],
      "time": "O(n²)",
      "space": "O(n)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n²).",
      "spaceWhy": "Two vectors of length n. Total auxiliary space is O(n).",
      "note": "Nonempty triangular shape expected. Signed sums can overflow; one-row update must run left to right to retain old right neighbor."
    },
    {
      "id": "source-spaceoptimized2",
      "name": "One-array DP",
      "sourceName": "spaceOptimized2",
      "start": 160,
      "end": 188,
      "idea": "Reduce stored states for F(r,c), minimum cost from triangle cell to base without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Bottom row values are the base.",
        "Apply F(r,c)=a[r][c]+min(F(r+1,c),F(r+1,c+1)). Update left to right, keeping the right child from the old lower row until it has been read.",
        "Return F(0,0) after the last layer."
      ],
      "time": "O(n²)",
      "space": "O(n)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n²).",
      "spaceWhy": "One vector of the retained state dimension. Total auxiliary space is O(n).",
      "note": "Nonempty triangular shape expected. Signed sums can overflow; one-row update must run left to right to retain old right neighbor.",
      "editorialIndex": 2
    }
  ],
  "dp-minimum-falling-path": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 50,
      "end": 60,
      "idea": "Explore the recurrence directly for F(r,c), minimum falling path ending at the bottom from cell.",
      "steps": [
        "Handle terminal states: Last row equals its values; outside columns invalid.",
        "Recursively apply: Add cell weight to min of three next-row neighbors.",
        "Return Minimum over starting columns; overlapping states are evaluated again."
      ],
      "time": "O(n·3^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(n·3^n) is a worst-case upper bound. At most three recursive children per state.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Square nonempty matrix expected. Finite sentinels and signed int addition limit cost range.",
      "helpers": [
        {
          "name": "solve",
          "start": 23,
          "end": 48
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 99,
      "end": 111,
      "idea": "Cache the result of F(r,c), minimum falling path ending at the bottom from cell so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Last row equals its values; outside columns invalid.",
        "For an uncached state apply: Add cell weight to min of three next-row neighbors.",
        "Store the returned value, then read Minimum over starting columns."
      ],
      "time": "O(n²) when cached; O(n·3^n) worst-case upper bound",
      "space": "O(n²)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n²) when every computed state is cached. A collision with the unset marker may invalidate the usual polynomial time bound.",
      "spaceWhy": "The cache takes O(n²), with an additional O(n) recursion stack.",
      "note": "Square nonempty matrix expected. Finite sentinels and signed int addition limit cost range. This excerpt also requires the file-level const int INF = 1e9. The unset marker INF=10^9 can equal a legitimate cost, causing repeated work.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 70,
          "end": 97
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 119,
      "end": 156,
      "idea": "Compute F(r,c), minimum falling path ending at the bottom from cell in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Last row equals its values; outside columns invalid.",
        "Fill in this order: Bottom to top, all columns. Apply Add cell weight to min of three next-row neighbors.",
        "Read the result: Minimum over starting columns."
      ],
      "time": "O(n²)",
      "space": "O(n²)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n²).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n²); no recursion stack.",
      "note": "Square nonempty matrix expected. Finite sentinels and signed int addition limit cost range.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row falling-path DP",
      "sourceName": "spaceOptimized",
      "start": 164,
      "end": 205,
      "idea": "Reduce stored states for F(r,c), minimum falling path ending at the bottom from cell without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Last row equals its values; outside columns invalid.",
        "Apply Add cell weight to min of three next-row neighbors. Read all three neighbors from the prior lower row, then replace that row.",
        "Return Minimum over starting columns after the last layer."
      ],
      "time": "O(n²)",
      "space": "O(n)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n²).",
      "spaceWhy": "Two vectors of length n. Total auxiliary space is O(n).",
      "note": "Square nonempty matrix expected. Finite sentinels and signed int addition limit cost range.",
      "editorialIndex": 2
    }
  ],
  "dp-cherry-pickup-2": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 91,
      "end": 97,
      "idea": "Explore the recurrence directly for F(r,c1,c2), maximum combined reward from two agents on row r.",
      "steps": [
        "Handle terminal states: Last row counts each occupied cell once.",
        "Recursively apply: Try nine pairs of column shifts −1,0,+1; add current reward once per distinct cell.",
        "Return F(0,0,C−1); overlapping states are evaluated again."
      ],
      "time": "O(9^R)",
      "space": "O(R)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(9^R) is a worst-case upper bound. Each row has up to nine joint column movements.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(R).",
      "note": "Finite invalid reward −10^8 may beat a very negative real path. No empty-grid guard; signed int reward can overflow.",
      "helpers": [
        {
          "name": "solve",
          "start": 46,
          "end": 89
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 157,
      "end": 168,
      "idea": "Cache the result of F(r,c1,c2), maximum combined reward from two agents on row r so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Last row counts each occupied cell once.",
        "For an uncached state apply: Try nine pairs of column shifts −1,0,+1; add current reward once per distinct cell.",
        "Store the returned value, then read F(0,0,C−1)."
      ],
      "time": "O(RC²) when cached; O(9^R) worst-case upper bound",
      "space": "O(RC²)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(RC²) when every computed state is cached. A collision with the unset marker may invalidate the usual polynomial time bound.",
      "spaceWhy": "The cache takes O(RC²), with an additional O(R) recursion stack.",
      "note": "Finite invalid reward −10^8 may beat a very negative real path. No empty-grid guard; signed int reward can overflow. A valid total of −1 equals the memo marker; signed rewards can cause repeated evaluations.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 107,
          "end": 155
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 176,
      "end": 238,
      "idea": "Compute F(r,c1,c2), maximum combined reward from two agents on row r in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Last row counts each occupied cell once.",
        "Fill in this order: Bottom to top, all column pairs. Apply Try nine pairs of column shifts −1,0,+1; add current reward once per distinct cell.",
        "Read the result: F(0,0,C−1)."
      ],
      "time": "O(RC²)",
      "space": "O(RC²)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(RC²).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(RC²); no recursion stack.",
      "note": "Finite invalid reward −10^8 may beat a very negative real path. No empty-grid guard; signed int reward can overflow.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-layer column-pair DP",
      "sourceName": "spaceOptimized",
      "start": 248,
      "end": 311,
      "idea": "Reduce stored states for F(r,c1,c2), maximum combined reward from two agents on row r without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Last row counts each occupied cell once.",
        "Apply Try nine pairs of column shifts −1,0,+1; add current reward once per distinct cell. All nine transitions read from the next row’s C×C state matrix; replace it after filling the current matrix.",
        "Return F(0,0,C−1) after the last layer."
      ],
      "time": "O(RC²)",
      "space": "O(C²)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(RC²).",
      "spaceWhy": "Two C×C matrices. Total auxiliary space is O(C²).",
      "note": "Finite invalid reward −10^8 may beat a very negative real path. No empty-grid guard; signed int reward can overflow.",
      "editorialIndex": 2
    }
  ],
  "dp-subset-sum": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 45,
      "end": 50,
      "idea": "Explore the recurrence directly for F(i,t), whether first i+1 items can form target t.",
      "steps": [
        "Handle terminal states: t=0 true; i=0 compares a[0] and t.",
        "Recursively apply: Skip item or take it if a[i]≤t, decreasing both index and target on take.",
        "Return F(n−1,T); overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Nonnegative items, nonempty array and nonnegative target assumed. Two-row source reads only the previous row; authored one-array variant scans targets downward.",
      "helpers": [
        {
          "name": "solve",
          "start": 27,
          "end": 43
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 82,
      "end": 89,
      "idea": "Cache the result of F(i,t), whether first i+1 items can form target t so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: t=0 true; i=0 compares a[0] and t.",
        "For an uncached state apply: Skip item or take it if a[i]≤t, decreasing both index and target on take.",
        "Store the returned value, then read F(n−1,T)."
      ],
      "time": "O(n(T+1))",
      "space": "O(n(T+1))",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n(T+1)) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n(T+1)), with an additional O(n) recursion stack.",
      "note": "Nonnegative items, nonempty array and nonnegative target assumed. Two-row source reads only the previous row; authored one-array variant scans targets downward.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 58,
          "end": 80
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 97,
      "end": 125,
      "idea": "Compute F(i,t), whether first i+1 items can form target t in dependency order using a full table.",
      "steps": [
        "Initialize base entries: t=0 true; i=0 compares a[0] and t.",
        "Fill in this order: Items in index order; all targets 0..T. Apply Skip item or take it if a[i]≤t, decreasing both index and target on take.",
        "Read the result: F(n−1,T)."
      ],
      "time": "O(n(T+1))",
      "space": "O(n(T+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n(T+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n(T+1)); no recursion stack.",
      "note": "Nonnegative items, nonempty array and nonnegative target assumed. Two-row source reads only the previous row; authored one-array variant scans targets downward.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized",
      "start": 133,
      "end": 163,
      "idea": "Reduce stored states for F(i,t), whether first i+1 items can form target t without changing the recurrence.",
      "steps": [
        "Initialize retained base values: t=0 true; i=0 compares a[0] and t.",
        "Apply Skip item or take it if a[i]≤t, decreasing both index and target on take. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(n−1,T) after the last layer."
      ],
      "time": "O(n(T+1))",
      "space": "O(T+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n(T+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(T+1).",
      "note": "Nonnegative items, nonempty array and nonnegative target assumed. Two-row source reads only the previous row; authored one-array variant scans targets downward."
    }
  ],
  "dp-partition-equal-subset": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 50,
      "end": 63,
      "idea": "Explore the recurrence directly for F(i,t), subset feasibility for half of total sum S.",
      "steps": [
        "Handle terminal states: Odd S immediately false; target zero true.",
        "Recursively apply: Skip or include a[i] when it fits target t.",
        "Return F(n−1,S/2); overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Nonnegative items expected. Empty input is unsafe in cached and iterative source variants; total stored in int.",
      "helpers": [
        {
          "name": "solve",
          "start": 32,
          "end": 48
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 95,
      "end": 112,
      "idea": "Cache the result of F(i,t), subset feasibility for half of total sum S so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Odd S immediately false; target zero true.",
        "For an uncached state apply: Skip or include a[i] when it fits target t.",
        "Store the returned value, then read F(n−1,S/2)."
      ],
      "time": "O(n(S+1))",
      "space": "O(n(S+1))",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n(S+1)) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n(S+1)), with an additional O(n) recursion stack.",
      "note": "Nonnegative items expected. Empty input is unsafe in cached and iterative source variants; total stored in int.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 71,
          "end": 93
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 120,
      "end": 160,
      "idea": "Compute F(i,t), subset feasibility for half of total sum S in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Odd S immediately false; target zero true.",
        "Fill in this order: Process items in order for t=0..S/2. Apply Skip or include a[i] when it fits target t.",
        "Read the result: F(n−1,S/2)."
      ],
      "time": "O(n(S+1))",
      "space": "O(n(S+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n(S+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n(S+1)); no recursion stack.",
      "note": "Nonnegative items expected. Empty input is unsafe in cached and iterative source variants; total stored in int.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized",
      "start": 168,
      "end": 210,
      "idea": "Reduce stored states for F(i,t), subset feasibility for half of total sum S without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Odd S immediately false; target zero true.",
        "Apply Skip or include a[i] when it fits target t. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(n−1,S/2) after the last layer."
      ],
      "time": "O(n(S+1))",
      "space": "O(S+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n(S+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(S+1).",
      "note": "Nonnegative items expected. Empty input is unsafe in cached and iterative source variants; total stored in int."
    }
  ],
  "dp-minimum-sum-partition": [
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 30,
      "end": 80,
      "idea": "Compute F(i,t), reachable subset totals through item i in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Zero reachable; first item's own sum reachable.",
        "Fill in this order: Items in order, all 0..S; scan only t≤S/2 afterward. Apply Union skip and include reachability.",
        "Read the result: Minimum reachable S−2t."
      ],
      "time": "O(n(S+1))",
      "space": "O(n(S+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n(S+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n(S+1)); no recursion stack.",
      "note": "Nonempty nonnegative array required; int total must fit. Source stores reachability up to the full sum S.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized",
      "start": 88,
      "end": 141,
      "idea": "Reduce stored states for F(i,t), reachable subset totals through item i without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Zero reachable; first item's own sum reachable.",
        "Apply Union skip and include reachability. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return Minimum reachable S−2t after the last layer."
      ],
      "time": "O(n(S+1))",
      "space": "O(S+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n(S+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(S+1).",
      "note": "Nonempty nonnegative array required; int total must fit. Source stores reachability up to the full sum S."
    }
  ],
  "dp-count-subsets-sum": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 54,
      "end": 59,
      "idea": "Explore the recurrence directly for F(i,t), number of index-distinct subsets with sum t.",
      "steps": [
        "Handle terminal states: At i=0: 2 for zero item and zero target, 1 for one valid choice, otherwise 0.",
        "Recursively apply: Count skip plus count take if item fits.",
        "Return F(n−1,T); overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Repeated values are different indices; zeros double choices. No modulus, int count can overflow; empty input unsafe. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "helpers": [
        {
          "name": "solve",
          "start": 31,
          "end": 52
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 98,
      "end": 106,
      "idea": "Cache the result of F(i,t), number of index-distinct subsets with sum t so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: At i=0: 2 for zero item and zero target, 1 for one valid choice, otherwise 0.",
        "For an uncached state apply: Count skip plus count take if item fits.",
        "Store the returned value, then read F(n−1,T)."
      ],
      "time": "O(n(T+1))",
      "space": "O(n(T+1))",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n(T+1)) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n(T+1)), with an additional O(n) recursion stack.",
      "note": "Repeated values are different indices; zeros double choices. No modulus, int count can overflow; empty input unsafe. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 69,
          "end": 96
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 114,
      "end": 148,
      "idea": "Compute F(i,t), number of index-distinct subsets with sum t in dependency order using a full table.",
      "steps": [
        "Initialize base entries: At i=0: 2 for zero item and zero target, 1 for one valid choice, otherwise 0.",
        "Fill in this order: Increasing item index and all targets including zero. Apply Count skip plus count take if item fits.",
        "Read the result: F(n−1,T)."
      ],
      "time": "O(n(T+1))",
      "space": "O(n(T+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n(T+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n(T+1)); no recursion stack.",
      "note": "Repeated values are different indices; zeros double choices. No modulus, int count can overflow; empty input unsafe. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized",
      "start": 158,
      "end": 195,
      "idea": "Reduce stored states for F(i,t), number of index-distinct subsets with sum t without changing the recurrence.",
      "steps": [
        "Initialize retained base values: At i=0: 2 for zero item and zero target, 1 for one valid choice, otherwise 0.",
        "Apply Count skip plus count take if item fits. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(n−1,T) after the last layer."
      ],
      "time": "O(n(T+1))",
      "space": "O(T+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n(T+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(T+1).",
      "note": "Repeated values are different indices; zeros double choices. No modulus, int count can overflow; empty input unsafe. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range."
    }
  ],
  "dp-partitions-difference": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 55,
      "end": 71,
      "idea": "Explore the recurrence directly for F(i,t), number of subsets with total t=(S+d)/2.",
      "steps": [
        "Handle terminal states: Reject impossible parity or abs(d)>S; first zero item doubles count.",
        "Recursively apply: Sum skip and take counts from previous index.",
        "Return Count at target t, for labeled difference d; overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Source expects nonnegative items and nonnegative difference. Counts have no modulus; empty input unsafe. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "helpers": [
        {
          "name": "solve",
          "start": 30,
          "end": 53
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 110,
      "end": 131,
      "idea": "Cache the result of F(i,t), number of subsets with total t=(S+d)/2 so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Reject impossible parity or abs(d)>S; first zero item doubles count.",
        "For an uncached state apply: Sum skip and take counts from previous index.",
        "Store the returned value, then read Count at target t, for labeled difference d."
      ],
      "time": "O(n(S+1))",
      "space": "O(n(S+1))",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n(S+1)) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n(S+1)), with an additional O(n) recursion stack.",
      "note": "Source expects nonnegative items and nonnegative difference. Counts have no modulus; empty input unsafe. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 81,
          "end": 108
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 139,
      "end": 186,
      "idea": "Compute F(i,t), number of subsets with total t=(S+d)/2 in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Reject impossible parity or abs(d)>S; first zero item doubles count.",
        "Fill in this order: Process all items, targets 0..t including zero. Apply Sum skip and take counts from previous index.",
        "Read the result: Count at target t, for labeled difference d."
      ],
      "time": "O(n(S+1))",
      "space": "O(n(S+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n(S+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n(S+1)); no recursion stack.",
      "note": "Source expects nonnegative items and nonnegative difference. Counts have no modulus; empty input unsafe. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized",
      "start": 196,
      "end": 247,
      "idea": "Reduce stored states for F(i,t), number of subsets with total t=(S+d)/2 without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Reject impossible parity or abs(d)>S; first zero item doubles count.",
        "Apply Sum skip and take counts from previous index. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return Count at target t, for labeled difference d after the last layer."
      ],
      "time": "O(n(S+1))",
      "space": "O(S+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n(S+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(S+1).",
      "note": "Source expects nonnegative items and nonnegative difference. Counts have no modulus; empty input unsafe. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range."
    }
  ],
  "dp-target-sum": [
    {
      "id": "source-spaceoptimized",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized",
      "start": 57,
      "end": 110,
      "idea": "Reduce stored states for F(i,t), subsets chosen for positive signs with t=(S+k)/2 without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Reject abs(k)>S and odd S+k; a zero contributes two sign choices.",
        "Apply Add skip/take counts for prior row. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return Count for t=(S+k)/2 after the last layer."
      ],
      "time": "O(n(S+1))",
      "space": "O(S+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n(S+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(S+1).",
      "note": "Nonnegative nonempty array assumed. No modulus, so signed int counts can overflow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range."
    }
  ],
  "dp-knapsack-01": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 73,
      "end": 80,
      "idea": "Explore the recurrence directly for F(i,w), maximum 0/1 knapsack value using indices ≤i and capacity w.",
      "steps": [
        "Handle terminal states: Source takes first item's value if it fits, otherwise zero.",
        "Recursively apply: Compare skip with v[i]+F(i−1,w−weight[i]) if it fits.",
        "Return F(n−1,W); overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Nonempty positive weights expected. Negative values may make the source force a loss instead of taking nothing; int sum can overflow.",
      "helpers": [
        {
          "name": "solve",
          "start": 47,
          "end": 71
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 125,
      "end": 139,
      "idea": "Cache the result of F(i,w), maximum 0/1 knapsack value using indices ≤i and capacity w so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Source takes first item's value if it fits, otherwise zero.",
        "For an uncached state apply: Compare skip with v[i]+F(i−1,w−weight[i]) if it fits.",
        "Store the returned value, then read F(n−1,W)."
      ],
      "time": "O(n(W+1)) when cached; O(2^n) worst-case upper bound",
      "space": "O(n(W+1))",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n(W+1)) when every computed state is cached. A collision with the unset marker may invalidate the usual polynomial time bound.",
      "spaceWhy": "The cache takes O(n(W+1)), with an additional O(n) recursion stack.",
      "note": "Nonempty positive weights expected. Negative values may make the source force a loss instead of taking nothing; int sum can overflow. A cached value −1 is indistinguishable from an uncomputed state for signed values.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 90,
          "end": 123
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 147,
      "end": 178,
      "idea": "Compute F(i,w), maximum 0/1 knapsack value using indices ≤i and capacity w in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Source takes first item's value if it fits, otherwise zero.",
        "Fill in this order: Increasing item index and capacity; one-array capacities descending. Apply Compare skip with v[i]+F(i−1,w−weight[i]) if it fits.",
        "Read the result: F(n−1,W)."
      ],
      "time": "O(n(W+1))",
      "space": "O(n(W+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n(W+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n(W+1)); no recursion stack.",
      "note": "Nonempty positive weights expected. Negative values may make the source force a loss instead of taking nothing; int sum can overflow.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized2",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized2",
      "start": 188,
      "end": 223,
      "idea": "Reduce stored states for F(i,w), maximum 0/1 knapsack value using indices ≤i and capacity w without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Source takes first item's value if it fits, otherwise zero.",
        "Apply Compare skip with v[i]+F(i−1,w−weight[i]) if it fits. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(n−1,W) after the last layer."
      ],
      "time": "O(n(W+1))",
      "space": "O(W+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n(W+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(W+1).",
      "note": "Nonempty positive weights expected. Negative values may make the source force a loss instead of taking nothing; int sum can overflow."
    },
    {
      "id": "source-spaceoptimized1",
      "name": "One-array DP",
      "sourceName": "spaceOptimized1",
      "start": 233,
      "end": 267,
      "idea": "Reduce stored states for F(i,w), maximum 0/1 knapsack value using indices ≤i and capacity w without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Source takes first item's value if it fits, otherwise zero.",
        "Apply Compare skip with v[i]+F(i−1,w−weight[i]) if it fits. Visit targets in descending order so an update cannot reuse the current item or source character.",
        "Return F(n−1,W) after the last layer."
      ],
      "time": "O(n(W+1))",
      "space": "O(W+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n(W+1)).",
      "spaceWhy": "One vector of the retained state dimension. Total auxiliary space is O(W+1).",
      "note": "Nonempty positive weights expected. Negative values may make the source force a loss instead of taking nothing; int sum can overflow.",
      "editorialIndex": 2
    }
  ],
  "dp-coin-change-min": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 85,
      "end": 98,
      "idea": "Explore the recurrence directly for F(i,a), fewest coins to form amount a with denominations ≤i.",
      "steps": [
        "Handle terminal states: First denomination: a/coin[0] if divisible, otherwise 10^8.",
        "Recursively apply: Skip denomination or use it and stay at i with amount reduced.",
        "Return F(n−1,A), convert impossible sentinel to −1; overlapping states are evaluated again."
      ],
      "time": "O(2^(n+A))",
      "space": "O(n+A)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^(n+A)) is a worst-case upper bound. Taking an item reduces the amount or length, while skipping decreases the index.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n+A).",
      "note": "Positive denominations and nonempty list needed. Sentinel 10^8 must exceed feasible counts.",
      "helpers": [
        {
          "name": "solve",
          "start": 59,
          "end": 83
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 140,
      "end": 157,
      "idea": "Cache the result of F(i,a), fewest coins to form amount a with denominations ≤i so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: First denomination: a/coin[0] if divisible, otherwise 10^8.",
        "For an uncached state apply: Skip denomination or use it and stay at i with amount reduced.",
        "Store the returned value, then read F(n−1,A), convert impossible sentinel to −1."
      ],
      "time": "O(n(A+1))",
      "space": "O(n(A+1))",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n(A+1)) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n(A+1)), with an additional O(n+A) recursion stack.",
      "note": "Positive denominations and nonempty list needed. Sentinel 10^8 must exceed feasible counts.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 108,
          "end": 138
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 164,
      "end": 201,
      "idea": "Compute F(i,a), fewest coins to form amount a with denominations ≤i in dependency order using a full table.",
      "steps": [
        "Initialize base entries: First denomination: a/coin[0] if divisible, otherwise 10^8.",
        "Fill in this order: Increasing denomination index and amount. Apply Skip denomination or use it and stay at i with amount reduced.",
        "Read the result: F(n−1,A), convert impossible sentinel to −1."
      ],
      "time": "O(n(A+1))",
      "space": "O(n(A+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n(A+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n(A+1)); no recursion stack.",
      "note": "Positive denominations and nonempty list needed. Sentinel 10^8 must exceed feasible counts.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized",
      "start": 211,
      "end": 251,
      "idea": "Reduce stored states for F(i,a), fewest coins to form amount a with denominations ≤i without changing the recurrence.",
      "steps": [
        "Initialize retained base values: First denomination: a/coin[0] if divisible, otherwise 10^8.",
        "Apply Skip denomination or use it and stay at i with amount reduced. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(n−1,A), convert impossible sentinel to −1 after the last layer."
      ],
      "time": "O(n(A+1))",
      "space": "O(A+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n(A+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(A+1).",
      "note": "Positive denominations and nonempty list needed. Sentinel 10^8 must exceed feasible counts."
    }
  ],
  "dp-coin-change-combinations": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 93,
      "end": 98,
      "idea": "Explore the recurrence directly for F(i,a), combinations to form amount a with denominations ≤i.",
      "steps": [
        "Handle terminal states: First denomination gives one way when divisible, zero otherwise.",
        "Recursively apply: Add skip and reuse-current-coin counts.",
        "Return F(n−1,A); overlapping states are evaluated again."
      ],
      "time": "O(2^(n+A))",
      "space": "O(n+A)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^(n+A)) is a worst-case upper bound. Taking an item reduces the amount or length, while skipping decreases the index.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n+A).",
      "note": "Positive distinct denominations and nonempty input assumed. Duplicate coin values double-count labeled denominations; no modulus and int can overflow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "helpers": [
        {
          "name": "solve",
          "start": 65,
          "end": 91
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 137,
      "end": 144,
      "idea": "Cache the result of F(i,a), combinations to form amount a with denominations ≤i so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: First denomination gives one way when divisible, zero otherwise.",
        "For an uncached state apply: Add skip and reuse-current-coin counts.",
        "Store the returned value, then read F(n−1,A)."
      ],
      "time": "O(n(A+1))",
      "space": "O(n(A+1))",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n(A+1)) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n(A+1)), with an additional O(n+A) recursion stack.",
      "note": "Positive distinct denominations and nonempty input assumed. Duplicate coin values double-count labeled denominations; no modulus and int can overflow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 108,
          "end": 135
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 152,
      "end": 187,
      "idea": "Compute F(i,a), combinations to form amount a with denominations ≤i in dependency order using a full table.",
      "steps": [
        "Initialize base entries: First denomination gives one way when divisible, zero otherwise.",
        "Fill in this order: Increasing denomination index and amount. Apply Add skip and reuse-current-coin counts.",
        "Read the result: F(n−1,A)."
      ],
      "time": "O(n(A+1))",
      "space": "O(n(A+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n(A+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n(A+1)); no recursion stack.",
      "note": "Positive distinct denominations and nonempty input assumed. Duplicate coin values double-count labeled denominations; no modulus and int can overflow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized",
      "start": 197,
      "end": 237,
      "idea": "Reduce stored states for F(i,a), combinations to form amount a with denominations ≤i without changing the recurrence.",
      "steps": [
        "Initialize retained base values: First denomination gives one way when divisible, zero otherwise.",
        "Apply Add skip and reuse-current-coin counts. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(n−1,A) after the last layer."
      ],
      "time": "O(n(A+1))",
      "space": "O(A+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n(A+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(A+1).",
      "note": "Positive distinct denominations and nonempty input assumed. Duplicate coin values double-count labeled denominations; no modulus and int can overflow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range."
    }
  ],
  "dp-knapsack-unbounded": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 87,
      "end": 92,
      "idea": "Explore the recurrence directly for F(i,w), best unbounded value within capacity w.",
      "steps": [
        "Handle terminal states: Source uses (w/weight[0])·value[0].",
        "Recursively apply: Compare skip with v[i]+F(i,w−weight[i]) if it fits.",
        "Return F(n−1,W); overlapping states are evaluated again."
      ],
      "time": "O(2^(n+W))",
      "space": "O(n+W)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^(n+W)) is a worst-case upper bound. Taking an item reduces the amount or length, while skipping decreases the index.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n+W).",
      "note": "Positive weights and nonempty array assumed. Negative first value can make the source force needless items. int products/sums can overflow.",
      "helpers": [
        {
          "name": "solve",
          "start": 64,
          "end": 85
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 128,
      "end": 135,
      "idea": "Cache the result of F(i,w), best unbounded value within capacity w so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Source uses (w/weight[0])·value[0].",
        "For an uncached state apply: Compare skip with v[i]+F(i,w−weight[i]) if it fits.",
        "Store the returned value, then read F(n−1,W)."
      ],
      "time": "O(n(W+1)) when cached; O(2^(n+W)) worst-case upper bound",
      "space": "O(n(W+1))",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n(W+1)) when every computed state is cached. A collision with the unset marker may invalidate the usual polynomial time bound.",
      "spaceWhy": "The cache takes O(n(W+1)), with an additional O(n+W) recursion stack.",
      "note": "Positive weights and nonempty array assumed. Negative first value can make the source force needless items. int products/sums can overflow. A cached value −1 is indistinguishable from an uncomputed state for signed values.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 102,
          "end": 126
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 143,
      "end": 175,
      "idea": "Compute F(i,w), best unbounded value within capacity w in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Source uses (w/weight[0])·value[0].",
        "Fill in this order: Increasing item index, capacities ascending for reuse. Apply Compare skip with v[i]+F(i,w−weight[i]) if it fits.",
        "Read the result: F(n−1,W)."
      ],
      "time": "O(n(W+1))",
      "space": "O(n(W+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n(W+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n(W+1)); no recursion stack.",
      "note": "Positive weights and nonempty array assumed. Negative first value can make the source force needless items. int products/sums can overflow.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized",
      "start": 186,
      "end": 221,
      "idea": "Reduce stored states for F(i,w), best unbounded value within capacity w without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Source uses (w/weight[0])·value[0].",
        "Apply Compare skip with v[i]+F(i,w−weight[i]) if it fits. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(n−1,W) after the last layer."
      ],
      "time": "O(n(W+1))",
      "space": "O(W+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n(W+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(W+1).",
      "note": "Positive weights and nonempty array assumed. Negative first value can make the source force needless items. int products/sums can overflow."
    },
    {
      "id": "source-spaceoptimizedonearray",
      "name": "One-array DP",
      "sourceName": "spaceOptimizedOneArray",
      "start": 231,
      "end": 262,
      "idea": "Reduce stored states for F(i,w), best unbounded value within capacity w without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Source uses (w/weight[0])·value[0].",
        "Apply Compare skip with v[i]+F(i,w−weight[i]) if it fits. Visit capacities or columns in ascending order; the current left entry is intentionally reused.",
        "Return F(n−1,W) after the last layer."
      ],
      "time": "O(n(W+1))",
      "space": "O(W+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n(W+1)).",
      "spaceWhy": "One vector of the retained state dimension. Total auxiliary space is O(W+1).",
      "note": "Positive weights and nonempty array assumed. Negative first value can make the source force needless items. int products/sums can overflow.",
      "editorialIndex": 2
    }
  ],
  "dp-rod-cutting": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 105,
      "end": 110,
      "idea": "Explore the recurrence directly for F(i,L), best price for exactly L units with lengths 1..i+1.",
      "steps": [
        "Handle terminal states: F(0,L)=L·price[0].",
        "Recursively apply: Compare skip length with price[i]+F(i,L−i−1).",
        "Return F(n−1,n); overlapping states are evaluated again."
      ],
      "time": "O(4^n) upper bound",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(4^n) upper bound is a worst-case upper bound. Taking an item reduces the amount or length, while skipping decreases the index.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Nonempty prices expected; signed int products or sums can overflow. Exact fill allows negative prices.",
      "helpers": [
        {
          "name": "solve",
          "start": 79,
          "end": 103
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 150,
      "end": 158,
      "idea": "Cache the result of F(i,L), best price for exactly L units with lengths 1..i+1 so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: F(0,L)=L·price[0].",
        "For an uncached state apply: Compare skip length with price[i]+F(i,L−i−1).",
        "Store the returned value, then read F(n−1,n)."
      ],
      "time": "O(n²) when cached; O(4^n) upper bound worst-case upper bound",
      "space": "O(n²)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n²) when every computed state is cached. A collision with the unset marker may invalidate the usual polynomial time bound.",
      "spaceWhy": "The cache takes O(n²), with an additional O(n) recursion stack.",
      "note": "Nonempty prices expected; signed int products or sums can overflow. Exact fill allows negative prices. A cached value −1 is indistinguishable from an uncomputed state for signed prices.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 120,
          "end": 148
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 166,
      "end": 201,
      "idea": "Compute F(i,L), best price for exactly L units with lengths 1..i+1 in dependency order using a full table.",
      "steps": [
        "Initialize base entries: F(0,L)=L·price[0].",
        "Fill in this order: Increasing cut length and remaining rod length. Apply Compare skip length with price[i]+F(i,L−i−1).",
        "Read the result: F(n−1,n)."
      ],
      "time": "O(n²)",
      "space": "O(n²)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n²).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n²); no recursion stack.",
      "note": "Nonempty prices expected; signed int products or sums can overflow. Exact fill allows negative prices.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized",
      "start": 212,
      "end": 250,
      "idea": "Reduce stored states for F(i,L), best price for exactly L units with lengths 1..i+1 without changing the recurrence.",
      "steps": [
        "Initialize retained base values: F(0,L)=L·price[0].",
        "Apply Compare skip length with price[i]+F(i,L−i−1). Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(n−1,n) after the last layer."
      ],
      "time": "O(n²)",
      "space": "O(n)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n²).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(n).",
      "note": "Nonempty prices expected; signed int products or sums can overflow. Exact fill allows negative prices."
    },
    {
      "id": "source-spaceoptimizedonearray",
      "name": "One-array DP",
      "sourceName": "spaceOptimizedOneArray",
      "start": 260,
      "end": 294,
      "idea": "Reduce stored states for F(i,L), best price for exactly L units with lengths 1..i+1 without changing the recurrence.",
      "steps": [
        "Initialize retained base values: F(0,L)=L·price[0].",
        "Apply Compare skip length with price[i]+F(i,L−i−1). Visit capacities or columns in ascending order; the current left entry is intentionally reused.",
        "Return F(n−1,n) after the last layer."
      ],
      "time": "O(n²)",
      "space": "O(n)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n²).",
      "spaceWhy": "One vector of the retained state dimension. Total auxiliary space is O(n).",
      "note": "Nonempty prices expected; signed int products or sums can overflow. Exact fill allows negative prices.",
      "editorialIndex": 2
    }
  ],
  "dp-lcs-length": [
    {
      "id": "source-recursion",
      "name": "Plain recursion — original fails to compile",
      "sourceName": "recursion",
      "start": 140,
      "end": 146,
      "idea": "Explore the recurrence directly for F(i,j), LCS length of two prefixes.",
      "steps": [
        "Handle terminal states: Either prefix empty has length zero.",
        "Recursively apply: On match 1+diagonal; otherwise max(up,left).",
        "Return F(n,m); overlapping states are evaluated again."
      ],
      "time": "O(2^(n+m))",
      "space": "O(n+m)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^(n+m)) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n+m).",
      "note": "Original file contains a syntax error in the plain recursive helper at line 137. The other excerpts can be used independently. The helper contains sxreturn rather than return; the source is preserved unchanged. Select a working memoized or tabulated excerpt instead.",
      "helpers": [
        {
          "name": "solve",
          "start": 123,
          "end": 138
        }
      ],
      "relatedOnly": true
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 177,
      "end": 186,
      "idea": "Cache the result of F(i,j), LCS length of two prefixes so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Either prefix empty has length zero.",
        "For an uncached state apply: On match 1+diagonal; otherwise max(up,left).",
        "Store the returned value, then read F(n,m)."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O((n+1)(m+1))",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O((n+1)(m+1)) when every computed state is cached.",
      "spaceWhy": "The cache takes O((n+1)(m+1)), with an additional O(n+m) recursion stack.",
      "note": "Original file contains a syntax error in the plain recursive helper at line 137. The other excerpts can be used independently.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 156,
          "end": 175
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 194,
      "end": 225,
      "idea": "Compute F(i,j), LCS length of two prefixes in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Either prefix empty has length zero.",
        "Fill in this order: Increasing both prefix lengths. Apply On match 1+diagonal; otherwise max(up,left).",
        "Read the result: F(n,m)."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O((n+1)(m+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O((n+1)(m+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O((n+1)(m+1)); no recursion stack.",
      "note": "Original file contains a syntax error in the plain recursive helper at line 137. The other excerpts can be used independently.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized",
      "start": 235,
      "end": 265,
      "idea": "Reduce stored states for F(i,j), LCS length of two prefixes without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Either prefix empty has length zero.",
        "Apply On match 1+diagonal; otherwise max(up,left). Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(n,m) after the last layer."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O(m+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O((n+1)(m+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(m+1).",
      "note": "Original file contains a syntax error in the plain recursive helper at line 137. The other excerpts can be used independently.",
      "editorialIndex": 2
    }
  ],
  "dp-lcs-reconstruct": [
    {
      "id": "source-tabulation",
      "name": "Length table + LCS reconstruction",
      "sourceName": "tabulation",
      "start": 10,
      "end": 66,
      "idea": "Maintain F(i,j), LCS length including prefixes up to i,j.",
      "steps": [
        "Initialize the state: Empty prefixes have length zero.",
        "Fill increasing prefix lengths, then backtrack. Match adds one to diagonal; mismatch chooses max above or left.",
        "Return One LCS in forward order."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O((n+1)(m+1)+min(n,m))",
      "timeWhy": "The state updates and all required preprocessing cost O((n+1)(m+1)). Backtracking takes at most n+m moves after building the table.",
      "spaceWhy": "Full prefix table plus reconstructed output of length at most min(n,m).",
      "note": "On a tie the original moves left. Returns an empty string for zero LCS, while the practice runner labels empty output EMPTY.",
      "editorialIndex": 2
    }
  ],
  "dp-longest-common-substring": [
    {
      "id": "source-longestcommonsubstringtab",
      "name": "Bottom-up tabulation",
      "sourceName": "longestCommonSubstringTab",
      "start": 81,
      "end": 108,
      "idea": "Compute F(i,j), length of common substring ending at i−1,j−1 in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Empty prefix boundaries zero.",
        "Fill in this order: Increasing prefix lengths; update global max. Apply Matching characters extend diagonal, mismatch resets to zero.",
        "Read the result: Maximum value over all cells."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O((n+1)(m+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O((n+1)(m+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O((n+1)(m+1)); no recursion stack.",
      "note": "String arguments passed by value; space includes their copies. A substring must remain contiguous.",
      "editorialIndex": 1
    },
    {
      "id": "source-longestcommonsubstringspace",
      "name": "Two-row DP",
      "sourceName": "longestCommonSubstringSpace",
      "start": 114,
      "end": 143,
      "idea": "Reduce stored states for F(i,j), length of common substring ending at i−1,j−1 without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Empty prefix boundaries zero.",
        "Apply Matching characters extend diagonal, mismatch resets to zero. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return Maximum value over all cells after the last layer."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O(n+m+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O((n+1)(m+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(n+m+1).",
      "note": "String arguments passed by value; space includes their copies. A substring must remain contiguous.",
      "editorialIndex": 2
    }
  ],
  "dp-longest-palindromic-subsequence": [
    {
      "id": "source-longestpalindromesubseqrec",
      "name": "Plain recursion",
      "sourceName": "longestPalindromeSubseqRec",
      "start": 103,
      "end": 110,
      "idea": "Explore the recurrence directly for F(i,j), LCS length between string s and reverse(s).",
      "steps": [
        "Handle terminal states: Empty prefix has length zero.",
        "Recursively apply: Match adds one to diagonal; mismatch takes max(up,left).",
        "Return F(n,n), longest palindromic subsequence length; overlapping states are evaluated again."
      ],
      "time": "O(4^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(4^n) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n). Any input/reversal/boundary copy is also linear in input length.",
      "note": "Reverse copy is needed. This length identity does not imply that every arbitrary reconstructed LCS is itself palindromic.",
      "helpers": [
        {
          "name": "helperRec",
          "start": 89,
          "end": 101
        }
      ]
    },
    {
      "id": "source-longestpalindromesubseqmemo",
      "name": "Top-down memoization",
      "sourceName": "longestPalindromeSubseqMemo",
      "start": 136,
      "end": 147,
      "idea": "Cache the result of F(i,j), LCS length between string s and reverse(s) so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Empty prefix has length zero.",
        "For an uncached state apply: Match adds one to diagonal; mismatch takes max(up,left).",
        "Store the returned value, then read F(n,n), longest palindromic subsequence length."
      ],
      "time": "O((n+1)²)",
      "space": "O((n+1)²)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O((n+1)²) when every computed state is cached.",
      "spaceWhy": "The cache takes O((n+1)²), with an additional O(n) recursion stack.",
      "note": "Reverse copy is needed. This length identity does not imply that every arbitrary reconstructed LCS is itself palindromic.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helperMemo",
          "start": 116,
          "end": 134
        }
      ]
    },
    {
      "id": "source-longestpalindromesubseqtab",
      "name": "Bottom-up tabulation",
      "sourceName": "longestPalindromeSubseqTab",
      "start": 153,
      "end": 179,
      "idea": "Compute F(i,j), LCS length between string s and reverse(s) in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Empty prefix has length zero.",
        "Fill in this order: Increase both prefix lengths. Apply Match adds one to diagonal; mismatch takes max(up,left).",
        "Read the result: F(n,n), longest palindromic subsequence length."
      ],
      "time": "O((n+1)²)",
      "space": "O((n+1)²)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O((n+1)²).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O((n+1)²); no recursion stack.",
      "note": "Reverse copy is needed. This length identity does not imply that every arbitrary reconstructed LCS is itself palindromic.",
      "editorialIndex": 1
    },
    {
      "id": "source-longestpalindromesubseqspace",
      "name": "Two-row DP",
      "sourceName": "longestPalindromeSubseqSpace",
      "start": 185,
      "end": 214,
      "idea": "Reduce stored states for F(i,j), LCS length between string s and reverse(s) without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Empty prefix has length zero.",
        "Apply Match adds one to diagonal; mismatch takes max(up,left). Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(n,n), longest palindromic subsequence length after the last layer."
      ],
      "time": "O((n+1)²)",
      "space": "O(n+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O((n+1)²).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(n+1).",
      "note": "Reverse copy is needed. This length identity does not imply that every arbitrary reconstructed LCS is itself palindromic.",
      "editorialIndex": 2
    }
  ],
  "dp-min-insertions-palindrome": [
    {
      "id": "source-mininsertionstab",
      "name": "Bottom-up tabulation",
      "sourceName": "minInsertionsTab",
      "start": 146,
      "end": 172,
      "idea": "Compute F(i,j), LCS length of s and its reversal in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Empty prefix boundaries zero.",
        "Fill in this order: Increase both prefix lengths. Apply Match: diagonal+1; mismatch: max(up,left).",
        "Read the result: n−F(n,n), minimal insertions."
      ],
      "time": "O((n+1)²)",
      "space": "O((n+1)²)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O((n+1)²).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O((n+1)²); no recursion stack.",
      "note": "The source creates a reversed copy and computes length only, not the resulting palindrome.",
      "editorialIndex": 1
    },
    {
      "id": "source-mininsertionsspace",
      "name": "Two-row DP",
      "sourceName": "minInsertionsSpace",
      "start": 178,
      "end": 206,
      "idea": "Reduce stored states for F(i,j), LCS length of s and its reversal without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Empty prefix boundaries zero.",
        "Apply Match: diagonal+1; mismatch: max(up,left). Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return n−F(n,n), minimal insertions after the last layer."
      ],
      "time": "O((n+1)²)",
      "space": "O(n+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O((n+1)²).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(n+1).",
      "note": "The source creates a reversed copy and computes length only, not the resulting palindrome.",
      "editorialIndex": 2
    }
  ],
  "dp-min-deletions-equal": [
    {
      "id": "source-mindistancetab",
      "name": "Bottom-up tabulation",
      "sourceName": "minDistanceTab",
      "start": 138,
      "end": 163,
      "idea": "Compute F(i,j), LCS length of the two strings in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Empty prefix boundaries zero.",
        "Fill in this order: Increase both prefix lengths. Apply Match: diagonal+1; mismatch: max(up,left).",
        "Read the result: n+m−2F(n,m), deletions across both strings."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O((n+1)(m+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O((n+1)(m+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O((n+1)(m+1)); no recursion stack.",
      "note": "String copies are included in the rolling space bound. One character removed from either string costs one operation.",
      "editorialIndex": 1
    },
    {
      "id": "source-mindistancespace",
      "name": "Two-row DP",
      "sourceName": "minDistanceSpace",
      "start": 169,
      "end": 196,
      "idea": "Reduce stored states for F(i,j), LCS length of the two strings without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Empty prefix boundaries zero.",
        "Apply Match: diagonal+1; mismatch: max(up,left). Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return n+m−2F(n,m), deletions across both strings after the last layer."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O(n+m+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O((n+1)(m+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(n+m+1).",
      "note": "String copies are included in the rolling space bound. One character removed from either string costs one operation.",
      "editorialIndex": 2
    }
  ],
  "dp-convert-insert-delete": [
    {
      "id": "source-minoperationstab",
      "name": "Bottom-up tabulation",
      "sourceName": "minOperationsTab",
      "start": 129,
      "end": 157,
      "idea": "Compute F(i,j), LCS length of original and target strings in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Empty prefix boundaries zero.",
        "Fill in this order: Increase both prefix lengths. Apply Match: diagonal+1; mismatch: max(up,left).",
        "Read the result: n−F(n,m) deletions plus m−F(n,m) insertions."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O((n+1)(m+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O((n+1)(m+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O((n+1)(m+1)); no recursion stack.",
      "note": "String copies included; replacement is not one allowed operation here.",
      "editorialIndex": 1
    },
    {
      "id": "source-minoperationsspace",
      "name": "Two-row DP",
      "sourceName": "minOperationsSpace",
      "start": 163,
      "end": 193,
      "idea": "Reduce stored states for F(i,j), LCS length of original and target strings without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Empty prefix boundaries zero.",
        "Apply Match: diagonal+1; mismatch: max(up,left). Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return n−F(n,m) deletions plus m−F(n,m) insertions after the last layer."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O(n+m+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O((n+1)(m+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(n+m+1).",
      "note": "String copies included; replacement is not one allowed operation here.",
      "editorialIndex": 2
    }
  ],
  "dp-shortest-common-supersequence": [
    {
      "id": "source-shortestcommonsupersequence",
      "name": "Length table + SCS reconstruction",
      "sourceName": "shortestCommonSupersequence",
      "start": 157,
      "end": 251,
      "idea": "Maintain F(i,j), length of longest common subsequence of prefixes.",
      "steps": [
        "Initialize the state: Empty prefix boundaries zero.",
        "Fill prefix lengths, then backtrack from (n,m). Match extends diagonal; mismatch takes max(up,left).",
        "Return One shortest common supersequence."
      ],
      "time": "O((n+1)(m+1)+n+m)",
      "space": "O((n+1)(m+1)+n+m)",
      "timeWhy": "The state updates and all required preprocessing cost O((n+1)(m+1)+n+m). Backtracking takes at most n+m moves after building the table.",
      "spaceWhy": "The retained values, helper arrays and any reconstruction storage take O((n+1)(m+1)+n+m).",
      "note": "Backtrack writes one char for matches and one unmatched char on each other move; ties move left. Empty result is returned as an empty string.",
      "editorialIndex": 2
    }
  ],
  "dp-distinct-subsequences": [
    {
      "id": "source-numdistinctrec",
      "name": "Plain recursion",
      "sourceName": "numDistinctRec",
      "start": 160,
      "end": 163,
      "idea": "Explore the recurrence directly for F(i,j), ways to select target prefix j from source prefix i.",
      "steps": [
        "Handle terminal states: Empty target gives 1; empty source with nonempty target gives 0.",
        "Recursively apply: Skip source char; if equal add count selecting it and reducing both prefixes.",
        "Return F(n,m); overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n+m)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n+m). Any input/reversal/boundary copy is also linear in input length.",
      "note": "Recursion uses int; cached/iterative versions store long long but return int. No modulus, counts can overflow or narrow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "helpers": [
        {
          "name": "helperRec",
          "start": 143,
          "end": 158
        }
      ]
    },
    {
      "id": "source-numdistinctmemo",
      "name": "Top-down memoization",
      "sourceName": "numDistinctMemo",
      "start": 196,
      "end": 207,
      "idea": "Cache the result of F(i,j), ways to select target prefix j from source prefix i so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Empty target gives 1; empty source with nonempty target gives 0.",
        "For an uncached state apply: Skip source char; if equal add count selecting it and reducing both prefixes.",
        "Store the returned value, then read F(n,m)."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O((n+1)(m+1))",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O((n+1)(m+1)) when every computed state is cached.",
      "spaceWhy": "The cache takes O((n+1)(m+1)), with an additional O(n+m) recursion stack.",
      "note": "Recursion uses int; cached/iterative versions store long long but return int. No modulus, counts can overflow or narrow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helperMemo",
          "start": 170,
          "end": 194
        }
      ]
    },
    {
      "id": "source-numdistincttab",
      "name": "Bottom-up tabulation",
      "sourceName": "numDistinctTab",
      "start": 214,
      "end": 245,
      "idea": "Compute F(i,j), ways to select target prefix j from source prefix i in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Empty target gives 1; empty source with nonempty target gives 0.",
        "Fill in this order: Increase source prefixes; one-array target index descending. Apply Skip source char; if equal add count selecting it and reducing both prefixes.",
        "Read the result: F(n,m)."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O((n+1)(m+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O((n+1)(m+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O((n+1)(m+1)); no recursion stack.",
      "note": "Recursion uses int; cached/iterative versions store long long but return int. No modulus, counts can overflow or narrow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 1
    },
    {
      "id": "source-numdistinctspace",
      "name": "Two-row DP",
      "sourceName": "numDistinctSpace",
      "start": 252,
      "end": 284,
      "idea": "Reduce stored states for F(i,j), ways to select target prefix j from source prefix i without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Empty target gives 1; empty source with nonempty target gives 0.",
        "Apply Skip source char; if equal add count selecting it and reducing both prefixes. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(n,m) after the last layer."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O(n+m+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O((n+1)(m+1)). A match reads the old diagonal and old above counts; mismatches copy the old above count.",
      "spaceWhy": "The retained array(s) use O(m+1), and copied input strings use O(n+m).",
      "note": "Recursion uses int; cached/iterative versions store long long but return int. No modulus, counts can overflow or narrow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range."
    },
    {
      "id": "source-numdistinctoptimal",
      "name": "One-array DP",
      "sourceName": "numDistinctOptimal",
      "start": 291,
      "end": 312,
      "idea": "Reduce stored states for F(i,j), ways to select target prefix j from source prefix i without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Empty target gives 1; empty source with nonempty target gives 0.",
        "Apply Skip source char; if equal add count selecting it and reducing both prefixes. Visit targets in descending order so an update cannot reuse the current item or source character.",
        "Return F(n,m) after the last layer."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O(n+m+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O((n+1)(m+1)).",
      "spaceWhy": "The retained array(s) use O(m+1), and copied input strings use O(n+m).",
      "note": "Recursion uses int; cached/iterative versions store long long but return int. No modulus, counts can overflow or narrow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 2
    }
  ],
  "dp-edit-distance": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 167,
      "end": 173,
      "idea": "Explore the recurrence directly for F(i,j), edit distance between prefixes.",
      "steps": [
        "Handle terminal states: Empty prefix costs remaining length.",
        "Recursively apply: Equal last chars use diagonal; otherwise 1+min(up,left,diagonal).",
        "Return F(n,m); overlapping states are evaluated again."
      ],
      "time": "O(3^(n+m))",
      "space": "O(n+m)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(3^(n+m)) is a worst-case upper bound. At most three recursive children per state.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n+m).",
      "note": "Insertion, deletion and replacement all have unit cost. Source uses two rows for reduced memory.",
      "helpers": [
        {
          "name": "solve",
          "start": 140,
          "end": 165
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 218,
      "end": 227,
      "idea": "Cache the result of F(i,j), edit distance between prefixes so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Empty prefix costs remaining length.",
        "For an uncached state apply: Equal last chars use diagonal; otherwise 1+min(up,left,diagonal).",
        "Store the returned value, then read F(n,m)."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O((n+1)(m+1))",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O((n+1)(m+1)) when every computed state is cached.",
      "spaceWhy": "The cache takes O((n+1)(m+1)), with an additional O(n+m) recursion stack.",
      "note": "Insertion, deletion and replacement all have unit cost. Source uses two rows for reduced memory.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 183,
          "end": 216
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 237,
      "end": 281,
      "idea": "Compute F(i,j), edit distance between prefixes in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Empty prefix costs remaining length.",
        "Fill in this order: Increasing prefix lengths. Apply Equal last chars use diagonal; otherwise 1+min(up,left,diagonal).",
        "Read the result: F(n,m)."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O((n+1)(m+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O((n+1)(m+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O((n+1)(m+1)); no recursion stack.",
      "note": "Insertion, deletion and replacement all have unit cost. Source uses two rows for reduced memory.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row DP",
      "sourceName": "spaceOptimized",
      "start": 291,
      "end": 334,
      "idea": "Reduce stored states for F(i,j), edit distance between prefixes without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Empty prefix costs remaining length.",
        "Apply Equal last chars use diagonal; otherwise 1+min(up,left,diagonal). Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(n,m) after the last layer."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O(m+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O((n+1)(m+1)).",
      "spaceWhy": "Two vectors of the retained state dimension. Total auxiliary space is O(m+1).",
      "note": "Insertion, deletion and replacement all have unit cost. Source uses two rows for reduced memory.",
      "editorialIndex": 2
    }
  ],
  "dp-wildcard-matching": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 190,
      "end": 196,
      "idea": "Explore the recurrence directly for F(i,j), whether text prefix i matches pattern prefix j.",
      "steps": [
        "Handle terminal states: Both empty true; empty text matches only all-star pattern prefix.",
        "Recursively apply: Literal or ? uses diagonal; * uses F(i,j−1) or F(i−1,j).",
        "Return F(n,m); overlapping states are evaluated again."
      ],
      "time": "O((m+1)2^(n+m))",
      "space": "O(n+m)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O((m+1)2^(n+m)) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n+m). Any input/reversal/boundary copy is also linear in input length.",
      "note": "The recursive empty-text boundary rescans the pattern prefix rather than memoizing it; iterative initialization is linear. Arguments are copied.",
      "helpers": [
        {
          "name": "solve",
          "start": 148,
          "end": 188
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 254,
      "end": 263,
      "idea": "Cache the result of F(i,j), whether text prefix i matches pattern prefix j so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Both empty true; empty text matches only all-star pattern prefix.",
        "For an uncached state apply: Literal or ? uses diagonal; * uses F(i,j−1) or F(i−1,j).",
        "Store the returned value, then read F(n,m)."
      ],
      "time": "O((n+1)(m+1)+m²)",
      "space": "O((n+1)(m+1))",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O((n+1)(m+1)+m²) when every computed state is cached. The uncached empty-text boundary rescans up to m characters per pattern prefix, adding O(m²) in the worst case.",
      "spaceWhy": "The cache takes O((n+1)(m+1)), with an additional O(n+m) recursion stack.",
      "note": "The recursive empty-text boundary rescans the pattern prefix rather than memoizing it; iterative initialization is linear. Arguments are copied.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 206,
          "end": 252
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 270,
      "end": 317,
      "idea": "Compute F(i,j), whether text prefix i matches pattern prefix j in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Both empty true; empty text matches only all-star pattern prefix.",
        "Fill in this order: Increasing text and pattern prefixes. Apply Literal or ? uses diagonal; * uses F(i,j−1) or F(i−1,j).",
        "Read the result: F(n,m)."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O((n+1)(m+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O((n+1)(m+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O((n+1)(m+1)); no recursion stack.",
      "note": "The recursive empty-text boundary rescans the pattern prefix rather than memoizing it; iterative initialization is linear. Arguments are copied.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row pattern DP",
      "sourceName": "spaceOptimized",
      "start": 327,
      "end": 374,
      "idea": "Reduce stored states for F(i,j), whether text prefix i matches pattern prefix j without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Both empty true; empty text matches only all-star pattern prefix.",
        "Apply Literal or ? uses diagonal; * uses F(i,j−1) or F(i−1,j). The star transition reads previous row at the same column and current row at the previous column.",
        "Return F(n,m) after the last layer."
      ],
      "time": "O((n+1)(m+1))",
      "space": "O(n+m+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O((n+1)(m+1)).",
      "spaceWhy": "Two pattern rows and copies of input strings. Total auxiliary space is O(n+m+1).",
      "note": "The recursive empty-text boundary rescans the pattern prefix rather than memoizing it; iterative initialization is linear. Arguments are copied.",
      "editorialIndex": 2
    }
  ],
  "dp-stock-one": [
    {
      "id": "source-maxprofit",
      "name": "Rolling prefix minimum",
      "sourceName": "maxProfit",
      "start": 115,
      "end": 136,
      "idea": "Maintain Prefix minimum of numeric sequence and best nonnegative later-minus-earlier difference.",
      "steps": [
        "Initialize the state: Minimum starts at first value; best difference zero.",
        "Scan forward from second element. Update best with a[i]−prefixMin, then update prefixMin.",
        "Return Maximum difference with earlier index."
      ],
      "time": "O(n)",
      "space": "O(1)",
      "timeWhy": "The state updates and all required preprocessing cost O(n).",
      "spaceWhy": "The retained values, helper arrays and any reconstruction storage take O(1).",
      "note": "Empty sequence is unsafe. This is an abstract array/state-machine exercise using fixed integer inputs.",
      "editorialIndex": 2
    }
  ],
  "dp-stock-unlimited": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 203,
      "end": 206,
      "idea": "Explore the recurrence directly for F(i,b), maximum score from day i with flag b indicating ready or holding state.",
      "steps": [
        "Handle terminal states: End of sequence returns zero.",
        "Recursively apply: Skip or change flag, applying −a[i] when opening and +a[i] when closing.",
        "Return F(0,ready); overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Abstract state machine; nonnegative numeric inputs expected. Signed int score may overflow for many positive changes.",
      "helpers": [
        {
          "name": "solve",
          "start": 170,
          "end": 201
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 257,
      "end": 265,
      "idea": "Cache the result of F(i,b), maximum score from day i with flag b indicating ready or holding state so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: End of sequence returns zero.",
        "For an uncached state apply: Skip or change flag, applying −a[i] when opening and +a[i] when closing.",
        "Store the returned value, then read F(0,ready)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n), with an additional O(n) recursion stack.",
      "note": "Abstract state machine; nonnegative numeric inputs expected. Signed int score may overflow for many positive changes.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 216,
          "end": 255
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 273,
      "end": 325,
      "idea": "Compute F(i,b), maximum score from day i with flag b indicating ready or holding state in dependency order using a full table.",
      "steps": [
        "Initialize base entries: End of sequence returns zero.",
        "Fill in this order: Backward from n−1, both flags. Apply Skip or change flag, applying −a[i] when opening and +a[i] when closing.",
        "Read the result: F(0,ready)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n); no recursion stack.",
      "note": "Abstract state machine; nonnegative numeric inputs expected. Signed int score may overflow for many positive changes.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Fixed-size rolling state DP",
      "sourceName": "spaceOptimized",
      "start": 335,
      "end": 387,
      "idea": "Reduce stored states for F(i,b), maximum score from day i with flag b indicating ready or holding state without changing the recurrence.",
      "steps": [
        "Initialize retained base values: End of sequence returns zero.",
        "Apply Skip or change flag, applying −a[i] when opening and +a[i] when closing. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(0,ready) after the last layer."
      ],
      "time": "O(n)",
      "space": "O(1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n).",
      "spaceWhy": "Two fixed-size arrays of state scores. Total auxiliary space is O(1).",
      "note": "Abstract state machine; nonnegative numeric inputs expected. Signed int score may overflow for many positive changes.",
      "editorialIndex": 2
    }
  ],
  "dp-stock-two-capacity": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 64,
      "end": 66,
      "idea": "Explore the recurrence directly for F(i,b,c), best score with status b and c remaining completed pairs.",
      "steps": [
        "Handle terminal states: End of sequence or c=0 returns zero.",
        "Recursively apply: Skip or flip status; decrement c only when closing a pair.",
        "Return F(0,ready,2); overlapping states are evaluated again."
      ],
      "time": "O((n+1)^4)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O((n+1)^4) is a worst-case upper bound. The recursion explores schedules with at most four actions: choosing action positions gives a polynomial upper bound for this fixed limit.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Fixed limit two pairs (four actions), so recursion has polynomial upper bound for this fixed capacity. Nonnegative numeric inputs assumed.",
      "helpers": [
        {
          "name": "solve",
          "start": 47,
          "end": 62
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 88,
      "end": 92,
      "idea": "Cache the result of F(i,b,c), best score with status b and c remaining completed pairs so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: End of sequence or c=0 returns zero.",
        "For an uncached state apply: Skip or flip status; decrement c only when closing a pair.",
        "Store the returned value, then read F(0,ready,2)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n), with an additional O(n) recursion stack.",
      "note": "Fixed limit two pairs (four actions), so recursion has polynomial upper bound for this fixed capacity. Nonnegative numeric inputs assumed.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 72,
          "end": 86
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 98,
      "end": 117,
      "idea": "Compute F(i,b,c), best score with status b and c remaining completed pairs in dependency order using a full table.",
      "steps": [
        "Initialize base entries: End of sequence or c=0 returns zero.",
        "Fill in this order: Backward days and capacities 1,2. Apply Skip or flip status; decrement c only when closing a pair.",
        "Read the result: F(0,ready,2)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n); no recursion stack.",
      "note": "Fixed limit two pairs (four actions), so recursion has polynomial upper bound for this fixed capacity. Nonnegative numeric inputs assumed.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Fixed-size rolling state DP",
      "sourceName": "spaceOptimized",
      "start": 123,
      "end": 144,
      "idea": "Reduce stored states for F(i,b,c), best score with status b and c remaining completed pairs without changing the recurrence.",
      "steps": [
        "Initialize retained base values: End of sequence or c=0 returns zero.",
        "Apply Skip or flip status; decrement c only when closing a pair. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(0,ready,2) after the last layer."
      ],
      "time": "O(n)",
      "space": "O(1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n).",
      "spaceWhy": "Two fixed-size arrays of state scores. Total auxiliary space is O(1).",
      "note": "Fixed limit two pairs (four actions), so recursion has polynomial upper bound for this fixed capacity. Nonnegative numeric inputs assumed.",
      "editorialIndex": 2
    }
  ],
  "dp-stock-two-actions": [
    {
      "id": "source-recursionn4",
      "name": "Plain recursion",
      "sourceName": "recursionN4",
      "start": 36,
      "end": 38,
      "idea": "Explore the recurrence directly for F(i,t), maximum score with action counter t∈[0,4].",
      "steps": [
        "Handle terminal states: End of sequence or t=4 returns zero.",
        "Recursively apply: Skip, or consume next action: even t subtracts a[i], odd t adds a[i].",
        "Return F(0,0); overlapping states are evaluated again."
      ],
      "time": "O((n+1)^4)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O((n+1)^4) is a worst-case upper bound. The recursion explores schedules with at most four actions: choosing action positions gives a polynomial upper bound for this fixed limit.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Fixed four actions, distinct from the capacity-and-status representation but equivalent pair limit. Numeric array exercise only.",
      "helpers": [
        {
          "name": "solveN4",
          "start": 22,
          "end": 34
        }
      ]
    },
    {
      "id": "source-memoizationn4",
      "name": "Top-down memoization",
      "sourceName": "memoizationN4",
      "start": 56,
      "end": 60,
      "idea": "Cache the result of F(i,t), maximum score with action counter t∈[0,4] so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: End of sequence or t=4 returns zero.",
        "For an uncached state apply: Skip, or consume next action: even t subtracts a[i], odd t adds a[i].",
        "Store the returned value, then read F(0,0)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n), with an additional O(n) recursion stack.",
      "note": "Fixed four actions, distinct from the capacity-and-status representation but equivalent pair limit. Numeric array exercise only.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemoN4",
          "start": 43,
          "end": 54
        }
      ]
    },
    {
      "id": "source-tabulationn4",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulationN4",
      "start": 65,
      "end": 79,
      "idea": "Compute F(i,t), maximum score with action counter t∈[0,4] in dependency order using a full table.",
      "steps": [
        "Initialize base entries: End of sequence or t=4 returns zero.",
        "Fill in this order: Backward days, all action states. Apply Skip, or consume next action: even t subtracts a[i], odd t adds a[i].",
        "Read the result: F(0,0)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n); no recursion stack.",
      "note": "Fixed four actions, distinct from the capacity-and-status representation but equivalent pair limit. Numeric array exercise only.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimizedn4",
      "name": "Fixed-size rolling state DP",
      "sourceName": "spaceOptimizedN4",
      "start": 84,
      "end": 100,
      "idea": "Reduce stored states for F(i,t), maximum score with action counter t∈[0,4] without changing the recurrence.",
      "steps": [
        "Initialize retained base values: End of sequence or t=4 returns zero.",
        "Apply Skip, or consume next action: even t subtracts a[i], odd t adds a[i]. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(0,0) after the last layer."
      ],
      "time": "O(n)",
      "space": "O(1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n).",
      "spaceWhy": "Two fixed-size arrays of state scores. Total auxiliary space is O(1).",
      "note": "Fixed four actions, distinct from the capacity-and-status representation but equivalent pair limit. Numeric array exercise only.",
      "editorialIndex": 2
    }
  ],
  "dp-stock-k-actions": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 58,
      "end": 60,
      "idea": "Explore the recurrence directly for F(i,t), best score using next action t of at most 2k.",
      "steps": [
        "Handle terminal states: End of sequence or t=2k returns zero.",
        "Recursively apply: Skip, or advance t with negative score on even t and positive on odd t.",
        "Return F(0,0); overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "No shortcut for large k; 2k counters are allocated. Nonnegative numeric inputs assumed; int totals can overflow.",
      "helpers": [
        {
          "name": "solve",
          "start": 43,
          "end": 56
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 79,
      "end": 83,
      "idea": "Cache the result of F(i,t), best score using next action t of at most 2k so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: End of sequence or t=2k returns zero.",
        "For an uncached state apply: Skip, or advance t with negative score on even t and positive on odd t.",
        "Store the returned value, then read F(0,0)."
      ],
      "time": "O((n+1)(k+1))",
      "space": "O((n+1)(k+1))",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O((n+1)(k+1)) when every computed state is cached.",
      "spaceWhy": "The cache takes O((n+1)(k+1)), with an additional O(n) recursion stack.",
      "note": "No shortcut for large k; 2k counters are allocated. Nonnegative numeric inputs assumed; int totals can overflow.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 65,
          "end": 77
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 88,
      "end": 103,
      "idea": "Compute F(i,t), best score using next action t of at most 2k in dependency order using a full table.",
      "steps": [
        "Initialize base entries: End of sequence or t=2k returns zero.",
        "Fill in this order: Backward days and action counters. Apply Skip, or advance t with negative score on even t and positive on odd t.",
        "Read the result: F(0,0)."
      ],
      "time": "O((n+1)(k+1))",
      "space": "O((n+1)(k+1))",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O((n+1)(k+1)).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O((n+1)(k+1)); no recursion stack.",
      "note": "No shortcut for large k; 2k counters are allocated. Nonnegative numeric inputs assumed; int totals can overflow.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Rolling action-counter DP",
      "sourceName": "spaceOptimized",
      "start": 108,
      "end": 124,
      "idea": "Reduce stored states for F(i,t), best score using next action t of at most 2k without changing the recurrence.",
      "steps": [
        "Initialize retained base values: End of sequence or t=2k returns zero.",
        "Apply Skip, or advance t with negative score on even t and positive on odd t. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(0,0) after the last layer."
      ],
      "time": "O((n+1)(k+1))",
      "space": "O(k+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O((n+1)(k+1)).",
      "spaceWhy": "Two vectors of 2k+1 scores. Total auxiliary space is O(k+1).",
      "note": "No shortcut for large k; 2k counters are allocated. Nonnegative numeric inputs assumed; int totals can overflow.",
      "editorialIndex": 2
    }
  ],
  "dp-stock-cooldown": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 62,
      "end": 64,
      "idea": "Explore the recurrence directly for F(i,b), best score with current status and one-step rest after closing.",
      "steps": [
        "Handle terminal states: Days past sequence end return zero.",
        "Recursively apply: Open changes status at i+1; close changes status at i+2; skip advances one day.",
        "Return F(0,ready); overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "One-day cooldown requires the additional future row. Signed int totals may overflow across many changes.",
      "helpers": [
        {
          "name": "solve",
          "start": 46,
          "end": 60
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 82,
      "end": 86,
      "idea": "Cache the result of F(i,b), best score with current status and one-step rest after closing so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Days past sequence end return zero.",
        "For an uncached state apply: Open changes status at i+1; close changes status at i+2; skip advances one day.",
        "Store the returned value, then read F(0,ready)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n), with an additional O(n) recursion stack.",
      "note": "One-day cooldown requires the additional future row. Signed int totals may overflow across many changes.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 69,
          "end": 80
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 91,
      "end": 106,
      "idea": "Compute F(i,b), best score with current status and one-step rest after closing in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Days past sequence end return zero.",
        "Fill in this order: Backward days, preserving both next and next-next state rows. Apply Open changes status at i+1; close changes status at i+2; skip advances one day.",
        "Read the result: F(0,ready)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n); no recursion stack.",
      "note": "One-day cooldown requires the additional future row. Signed int totals may overflow across many changes.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Rolling three-day DP",
      "sourceName": "spaceOptimized",
      "start": 111,
      "end": 132,
      "idea": "Reduce stored states for F(i,b), best score with current status and one-step rest after closing without changing the recurrence.",
      "steps": [
        "Initialize retained base values: Days past sequence end return zero.",
        "Apply Open changes status at i+1; close changes status at i+2; skip advances one day. Closing uses the state two days ahead; after computing current, shift both future rows.",
        "Return F(0,ready) after the last layer."
      ],
      "time": "O(n)",
      "space": "O(1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n).",
      "spaceWhy": "Three fixed-size two-state vectors. Total auxiliary space is O(1).",
      "note": "One-day cooldown requires the additional future row. Signed int totals may overflow across many changes.",
      "editorialIndex": 2
    }
  ],
  "dp-stock-fee": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 60,
      "end": 62,
      "idea": "Explore the recurrence directly for F(i,b), max score with ready/holding flag and fixed transition fee.",
      "steps": [
        "Handle terminal states: End of sequence returns zero.",
        "Recursively apply: Skip, open for −a[i]−fee, or close for +a[i].",
        "Return F(0,ready); overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Source deducts fee at opening exactly once per pair. Nonnegative numeric inputs assumed; int totals may overflow.",
      "helpers": [
        {
          "name": "solve",
          "start": 46,
          "end": 58
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 80,
      "end": 84,
      "idea": "Cache the result of F(i,b), max score with ready/holding flag and fixed transition fee so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: End of sequence returns zero.",
        "For an uncached state apply: Skip, open for −a[i]−fee, or close for +a[i].",
        "Store the returned value, then read F(0,ready)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n), with an additional O(n) recursion stack.",
      "note": "Source deducts fee at opening exactly once per pair. Nonnegative numeric inputs assumed; int totals may overflow.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 67,
          "end": 78
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 89,
      "end": 103,
      "idea": "Compute F(i,b), max score with ready/holding flag and fixed transition fee in dependency order using a full table.",
      "steps": [
        "Initialize base entries: End of sequence returns zero.",
        "Fill in this order: Backward days and both flags. Apply Skip, open for −a[i]−fee, or close for +a[i].",
        "Read the result: F(0,ready)."
      ],
      "time": "O(n)",
      "space": "O(n)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n); no recursion stack.",
      "note": "Source deducts fee at opening exactly once per pair. Nonnegative numeric inputs assumed; int totals may overflow.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Fixed-size rolling state DP",
      "sourceName": "spaceOptimized",
      "start": 108,
      "end": 125,
      "idea": "Reduce stored states for F(i,b), max score with ready/holding flag and fixed transition fee without changing the recurrence.",
      "steps": [
        "Initialize retained base values: End of sequence returns zero.",
        "Apply Skip, open for −a[i]−fee, or close for +a[i]. Read the needed previous row and any current-row predecessor; replace the prior row after filling the current row.",
        "Return F(0,ready) after the last layer."
      ],
      "time": "O(n)",
      "space": "O(1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O(n).",
      "spaceWhy": "Two fixed-size arrays of state scores. Total auxiliary space is O(1).",
      "note": "Source deducts fee at opening exactly once per pair. Nonnegative numeric inputs assumed; int totals may overflow.",
      "editorialIndex": 2
    }
  ],
  "dp-lis-pick-skip": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 62,
      "end": 64,
      "idea": "Explore the recurrence directly for F(i,p), max increasing subsequence length from i with previous chosen index p.",
      "steps": [
        "Handle terminal states: At i=n return zero; p=−1 allows any first item.",
        "Recursively apply: Skip or take if p=−1 or a[i]>a[p], then set p=i.",
        "Return F(0,−1); overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. At most two recursive choices per step.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Shift previous index by +1 for table access. Strict comparison excludes equal values.",
      "helpers": [
        {
          "name": "solve",
          "start": 47,
          "end": 60
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 85,
      "end": 90,
      "idea": "Cache the result of F(i,p), max increasing subsequence length from i with previous chosen index p so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: At i=n return zero; p=−1 allows any first item.",
        "For an uncached state apply: Skip or take if p=−1 or a[i]>a[p], then set p=i.",
        "Store the returned value, then read F(0,−1)."
      ],
      "time": "O((n+1)²)",
      "space": "O((n+1)²)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O((n+1)²) when every computed state is cached.",
      "spaceWhy": "The cache takes O((n+1)²), with an additional O(n) recursion stack.",
      "note": "Shift previous index by +1 for table access. Strict comparison excludes equal values.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 69,
          "end": 83
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 95,
      "end": 119,
      "idea": "Compute F(i,p), max increasing subsequence length from i with previous chosen index p in dependency order using a full table.",
      "steps": [
        "Initialize base entries: At i=n return zero; p=−1 allows any first item.",
        "Fill in this order: Backward i; previous index from i−1 down to −1. Apply Skip or take if p=−1 or a[i]>a[p], then set p=i.",
        "Read the result: F(0,−1)."
      ],
      "time": "O((n+1)²)",
      "space": "O((n+1)²)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O((n+1)²).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O((n+1)²); no recursion stack.",
      "note": "Shift previous index by +1 for table access. Strict comparison excludes equal values.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Two-row pick/skip DP",
      "sourceName": "spaceOptimized",
      "start": 124,
      "end": 146,
      "idea": "Reduce stored states for F(i,p), max increasing subsequence length from i with previous chosen index p without changing the recurrence.",
      "steps": [
        "Initialize retained base values: At i=n return zero; p=−1 allows any first item.",
        "Apply Skip or take if p=−1 or a[i]>a[p], then set p=i. The next-index row supplies both skip and take states; previous index is offset by one.",
        "Return F(0,−1) after the last layer."
      ],
      "time": "O((n+1)²)",
      "space": "O(n+1)",
      "timeWhy": "The same state transitions are performed as in full tabulation, so time remains O((n+1)²).",
      "spaceWhy": "Two arrays of n+1 entries. Total auxiliary space is O(n+1).",
      "note": "Shift previous index by +1 for table access. Strict comparison excludes equal values.",
      "editorialIndex": 2
    }
  ],
  "dp-lis-ending-index": [
    {
      "id": "source-lengthoflis",
      "name": "Ending-index length DP",
      "sourceName": "lengthOfLIS",
      "start": 4,
      "end": 26,
      "idea": "Maintain L(i), strictly increasing subsequence length ending at index i.",
      "steps": [
        "Initialize the state: Each element starts a subsequence of length 1.",
        "Increasing endpoints, compare all earlier indices. For each j<i with a[j]<a[i], maximize 1+L(j).",
        "Return Maximum L(i)."
      ],
      "time": "O(n²)",
      "space": "O(n)",
      "timeWhy": "The state updates and all required preprocessing cost O(n²). Each endpoint may compare with all earlier endpoints.",
      "spaceWhy": "The retained values, helper arrays and any reconstruction storage take O(n).",
      "note": "Source initializes answer to one and returns 1 for empty input; reference returns 0.",
      "editorialIndex": 1
    }
  ],
  "dp-lis-binary-search": [
    {
      "id": "source-lengthoflis",
      "name": "Binary-search tails",
      "sourceName": "lengthOfLIS",
      "start": 38,
      "end": 60,
      "idea": "Maintain tails[len−1], smallest ending value of an increasing subsequence of length len.",
      "steps": [
        "Initialize the state: Start with empty tails.",
        "Each element in input order; binary search lower_bound. Replace first tail ≥ current value, or append if none.",
        "Return Length of tails."
      ],
      "time": "O(n log(n+1))",
      "space": "O(n)",
      "timeWhy": "The state updates and all required preprocessing cost O(n log(n+1)). Each input element performs one lower_bound on the current tails vector.",
      "spaceWhy": "The retained values, helper arrays and any reconstruction storage take O(n).",
      "note": "Tails are not guaranteed to form a subsequence themselves. Equal values replace rather than increase length.",
      "editorialIndex": 2
    }
  ],
  "dp-print-lis": [
    {
      "id": "source-getlis",
      "name": "Ending-index DP + parent pointers",
      "sourceName": "getLIS",
      "start": 32,
      "end": 80,
      "idea": "Maintain L(i), longest subsequence ending at i plus parent index.",
      "steps": [
        "Initialize the state: Initialize L(i)=1 and parent[i]=i.",
        "Increasing endpoint index, earlier indices in order. On strict improvement from earlier smaller j, set parent[i]=j.",
        "Return Backtrack from earliest maximum endpoint, reverse."
      ],
      "time": "O(n²)",
      "space": "O(n)",
      "timeWhy": "The state updates and all required preprocessing cost O(n²). Each endpoint may compare with all earlier endpoints.",
      "spaceWhy": "The retained values, helper arrays and any reconstruction storage take O(n).",
      "note": "Empty input unsafe. Strict improvement keeps the first predecessor and first endpoint on ties.",
      "editorialIndex": 2
    }
  ],
  "dp-largest-divisible-subset": [
    {
      "id": "source-largestdivisiblesubset",
      "name": "Sorted divisible-chain DP + parent pointers",
      "sourceName": "largestDivisibleSubset",
      "start": 42,
      "end": 93,
      "idea": "Maintain L(i), longest chain of sorted positive integers ending at a[i].",
      "steps": [
        "Initialize the state: Initialize length 1 and self parent.",
        "Sort increasing, then scan endpoints in order. If a[i] divisible by a[j], update best ending length and parent.",
        "Return Backtrack and reverse longest chain."
      ],
      "time": "O(n²)",
      "space": "O(n)",
      "timeWhy": "The state updates and all required preprocessing cost O(n²). Each endpoint may compare with all earlier endpoints.",
      "spaceWhy": "The retained values, helper arrays and any reconstruction storage take O(n).",
      "note": "Mutates input via sort. Positive values required to avoid remainder by zero; class Solution supplies the method. The excerpt is a member of class Solution; copy the full class for standalone use.",
      "editorialIndex": 2
    }
  ],
  "dp-longest-string-chain": [
    {
      "id": "source-longeststrchain",
      "name": "Sorted ending-index DP",
      "sourceName": "longestStrChain",
      "start": 73,
      "end": 98,
      "idea": "Maintain L(i), longest string chain ending at word i.",
      "steps": [
        "Initialize the state: Single word gives length 1.",
        "Sort by length, then test every earlier word. If earlier word is exactly one insertion shorter, compare L(j)+1.",
        "Return Max L(i)."
      ],
      "time": "O(n²L+n log n)",
      "space": "O(n)",
      "timeWhy": "The state updates and all required preprocessing cost O(n²L+n log n). Each endpoint may compare with all earlier endpoints. Each candidate predecessor is tested by a linear two-pointer scan of up to L characters; sorting compares lengths.",
      "spaceWhy": "The retained values, helper arrays and any reconstruction storage take O(n).",
      "note": "L is maximum word length; two-pointer check costs O(L). Sorting mutates input and empty list returns 1.",
      "editorialIndex": 1,
      "helpers": [
        {
          "name": "comp",
          "start": 40,
          "end": 42
        },
        {
          "name": "check",
          "start": 46,
          "end": 67
        }
      ]
    }
  ],
  "dp-longest-bitonic-subsequence": [
    {
      "id": "source-longestbitonicsequence",
      "name": "Two directional DP tables",
      "sourceName": "longestBitonicSequence",
      "start": 41,
      "end": 80,
      "idea": "Maintain Up(i), increasing chain ending at i; Down(i), decreasing chain starting there.",
      "steps": [
        "Initialize the state: Both lengths start at one.",
        "Increasing i for Up, decreasing i for Down. Extend from strictly smaller earlier/later values respectively.",
        "Return Max Up(i)+Down(i)−1 with both lengths >1."
      ],
      "time": "O(n²)",
      "space": "O(n)",
      "timeWhy": "The state updates and all required preprocessing cost O(n²). Each endpoint may compare with all earlier endpoints.",
      "spaceWhy": "The retained values, helper arrays and any reconstruction storage take O(n).",
      "note": "Requires both a strict rise and fall; purely monotone sequences return zero.",
      "editorialIndex": 1
    }
  ],
  "dp-number-of-lis": [
    {
      "id": "source-findnumberoflis",
      "name": "Ending-index length/count DP",
      "sourceName": "findNumberOfLIS",
      "start": 42,
      "end": 89,
      "idea": "Maintain L(i) and C(i), best increasing length and count ending at i.",
      "steps": [
        "Initialize the state: Every index is one singleton subsequence.",
        "Increasing endpoint i, all earlier indices j. For smaller predecessor: replace count on longer length, add count on equal length.",
        "Return Sum C(i) for endpoints of global best length."
      ],
      "time": "O(n²)",
      "space": "O(n)",
      "timeWhy": "The state updates and all required preprocessing cost O(n²). Each endpoint may compare with all earlier endpoints.",
      "spaceWhy": "The retained values, helper arrays and any reconstruction storage take O(n).",
      "note": "Counts index-distinct choices; no modulus and int can overflow. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 1
    }
  ],
  "dp-matrix-chain": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 68,
      "end": 72,
      "idea": "Explore the recurrence directly for F(i,j), least multiplication cost for matrix indices i..j.",
      "steps": [
        "Handle terminal states: One matrix requires zero operations.",
        "Recursively apply: Try split k; F(i,k)+F(k+1,j)+d[i−1]d[k]d[j].",
        "Return F(1,n−1) for n dimensions; overlapping states are evaluated again."
      ],
      "time": "O(3^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(3^n) is a worst-case upper bound. Each split makes two smaller recursive calls; summing their costs across all split points gives an exponential bound.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Finite initial best 10^9 clips larger valid costs, e.g. dimensions [1000,1000,2000]. Products may overflow int; fewer than two dimensions unsupported.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solve",
          "start": 49,
          "end": 66
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 97,
      "end": 102,
      "idea": "Cache the result of F(i,j), least multiplication cost for matrix indices i..j so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: One matrix requires zero operations.",
        "For an uncached state apply: Try split k; F(i,k)+F(k+1,j)+d[i−1]d[k]d[j].",
        "Store the returned value, then read F(1,n−1) for n dimensions."
      ],
      "time": "O(n³)",
      "space": "O(n²)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n³) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n²), with an additional O(n) recursion stack.",
      "note": "Finite initial best 10^9 clips larger valid costs, e.g. dimensions [1000,1000,2000]. Products may overflow int; fewer than two dimensions unsupported.",
      "editorialIndex": 1,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 78,
          "end": 95
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 108,
      "end": 137,
      "idea": "Compute F(i,j), least multiplication cost for matrix indices i..j in dependency order using a full table.",
      "steps": [
        "Initialize base entries: One matrix requires zero operations.",
        "Fill in this order: Increasing interval length (or decreasing i and increasing j). Apply Try split k; F(i,k)+F(k+1,j)+d[i−1]d[k]d[j].",
        "Read the result: F(1,n−1) for n dimensions."
      ],
      "time": "O(n³)",
      "space": "O(n²)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n³). Every interval tries each possible split, not constant work per state.",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n²); no recursion stack.",
      "note": "Finite initial best 10^9 clips larger valid costs, e.g. dimensions [1000,1000,2000]. Products may overflow int; fewer than two dimensions unsupported.",
      "editorialIndex": 2
    }
  ],
  "dp-min-cut-stick": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 60,
      "end": 67,
      "idea": "Explore the recurrence directly for F(i,j), minimum cut cost for sorted cut indices i..j.",
      "steps": [
        "Handle terminal states: Empty interval costs zero; add boundary cuts 0 and length.",
        "Recursively apply: Choose first cut k; pay cuts[j+1]−cuts[i−1] plus both subintervals.",
        "Return Cost for all original cuts; overlapping states are evaluated again."
      ],
      "time": "O(3^n)",
      "space": "O(n+1)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(3^n) is a worst-case upper bound. Each split makes two smaller recursive calls; summing their costs across all split points gives an exponential bound.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n+1). Any input/reversal/boundary copy is also linear in input length.",
      "note": "Sorts a copy with boundary endpoints. Distinct interior cuts assumed; initial best 10^9 and int totals can clip or overflow.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solve",
          "start": 43,
          "end": 57
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 91,
      "end": 99,
      "idea": "Cache the result of F(i,j), minimum cut cost for sorted cut indices i..j so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Empty interval costs zero; add boundary cuts 0 and length.",
        "For an uncached state apply: Choose first cut k; pay cuts[j+1]−cuts[i−1] plus both subintervals.",
        "Store the returned value, then read Cost for all original cuts."
      ],
      "time": "O((n+1)³)",
      "space": "O((n+1)²)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O((n+1)³) when every computed state is cached.",
      "spaceWhy": "The cache takes O((n+1)²), with an additional O(n+1) recursion stack.",
      "note": "Sorts a copy with boundary endpoints. Distinct interior cuts assumed; initial best 10^9 and int totals can clip or overflow.",
      "editorialIndex": 1,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 73,
          "end": 89
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 105,
      "end": 134,
      "idea": "Compute F(i,j), minimum cut cost for sorted cut indices i..j in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Empty interval costs zero; add boundary cuts 0 and length.",
        "Fill in this order: Increasing interval length. Apply Choose first cut k; pay cuts[j+1]−cuts[i−1] plus both subintervals.",
        "Read the result: Cost for all original cuts."
      ],
      "time": "O((n+1)³)",
      "space": "O((n+1)²)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O((n+1)³). Every interval tries each possible split, not constant work per state.",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O((n+1)²); no recursion stack.",
      "note": "Sorts a copy with boundary endpoints. Distinct interior cuts assumed; initial best 10^9 and int totals can clip or overflow.",
      "editorialIndex": 2
    }
  ],
  "dp-burst-balloons": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 130,
      "end": 138,
      "idea": "Explore the recurrence directly for F(i,j), best score for removing all balloons i..j.",
      "steps": [
        "Handle terminal states: Empty interval returns zero; padding values are 1.",
        "Recursively apply: Choose k removed last; multiply fixed boundaries and a[k], add left and right subintervals.",
        "Return F(1,n); overlapping states are evaluated again."
      ],
      "time": "O(3^n)",
      "space": "O(n+1)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(3^n) is a worst-case upper bound. Each split makes two smaller recursive calls; summing their costs across all split points gives an exponential bound.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n+1). Any input/reversal/boundary copy is also linear in input length.",
      "note": "Copies array to add two boundary values. Product and score use int; nonnegative values are assumed.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solve",
          "start": 111,
          "end": 128
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 163,
      "end": 172,
      "idea": "Cache the result of F(i,j), best score for removing all balloons i..j so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: Empty interval returns zero; padding values are 1.",
        "For an uncached state apply: Choose k removed last; multiply fixed boundaries and a[k], add left and right subintervals.",
        "Store the returned value, then read F(1,n)."
      ],
      "time": "O((n+1)³)",
      "space": "O((n+1)²)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O((n+1)³) when every computed state is cached.",
      "spaceWhy": "The cache takes O((n+1)²), with an additional O(n+1) recursion stack.",
      "note": "Copies array to add two boundary values. Product and score use int; nonnegative values are assumed.",
      "editorialIndex": 1,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 144,
          "end": 161
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 178,
      "end": 208,
      "idea": "Compute F(i,j), best score for removing all balloons i..j in dependency order using a full table.",
      "steps": [
        "Initialize base entries: Empty interval returns zero; padding values are 1.",
        "Fill in this order: Increasing interval length. Apply Choose k removed last; multiply fixed boundaries and a[k], add left and right subintervals.",
        "Read the result: F(1,n)."
      ],
      "time": "O((n+1)³)",
      "space": "O((n+1)²)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O((n+1)³). Every interval tries each possible split, not constant work per state.",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O((n+1)²); no recursion stack.",
      "note": "Copies array to add two boundary values. Product and score use int; nonnegative values are assumed.",
      "editorialIndex": 2
    }
  ],
  "dp-boolean-parenthesization": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 79,
      "end": 82,
      "idea": "Explore the recurrence directly for F(i,j,b), number of parenthesizations with desired truth b.",
      "steps": [
        "Handle terminal states: One operand contributes 1 iff it equals desired truth.",
        "Recursively apply: At each operator split, multiply counts of left/right truth combinations that yield b.",
        "Return Count of true expressions; overlapping states are evaluated again."
      ],
      "time": "O(5^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(5^n) is a worst-case upper bound. Each split evaluates both truth values of both subintervals.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n). Any input/reversal/boundary copy is also linear in input length.",
      "note": "n is number of operands (expression length 2n−1). Counts use int without modulus, so overflow occurs for sufficiently long expressions. Empty expression unsafe in table variant. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solve",
          "start": 43,
          "end": 77
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 124,
      "end": 129,
      "idea": "Cache the result of F(i,j,b), number of parenthesizations with desired truth b so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: One operand contributes 1 iff it equals desired truth.",
        "For an uncached state apply: At each operator split, multiply counts of left/right truth combinations that yield b.",
        "Store the returned value, then read Count of true expressions."
      ],
      "time": "O(n³)",
      "space": "O(n²)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n³) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n²), with an additional O(n) recursion stack.",
      "note": "n is number of operands (expression length 2n−1). Counts use int without modulus, so overflow occurs for sufficiently long expressions. Empty expression unsafe in table variant. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 1,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 88,
          "end": 122
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 135,
      "end": 181,
      "idea": "Compute F(i,j,b), number of parenthesizations with desired truth b in dependency order using a full table.",
      "steps": [
        "Initialize base entries: One operand contributes 1 iff it equals desired truth.",
        "Fill in this order: Increasing interval length with operand/operator parity. Apply At each operator split, multiply counts of left/right truth combinations that yield b.",
        "Read the result: Count of true expressions."
      ],
      "time": "O(n³)",
      "space": "O(n²)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n³). Every interval tries each possible split, not constant work per state.",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n²); no recursion stack.",
      "note": "n is number of operands (expression length 2n−1). Counts use int without modulus, so overflow occurs for sufficiently long expressions. Empty expression unsafe in table variant. The practice contract may use a modulus or wider arithmetic; source complexity does not guarantee equal results beyond its integer range.",
      "editorialIndex": 2
    }
  ],
  "dp-palindrome-partition-cuts": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 83,
      "end": 88,
      "idea": "Explore the recurrence directly for F(i), fewest palindromic segments covering suffix from i.",
      "steps": [
        "Handle terminal states: F(n)=0.",
        "Recursively apply: For every palindromic prefix s[i..j], minimize 1+F(j+1).",
        "Return F(0)−1 cuts; overlapping states are evaluated again."
      ],
      "time": "O(n²2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(n²2^n) is a worst-case upper bound. Up to 2^(n−1) boundary selections are possible, with an additional scan for each candidate prefix.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n). Any input/reversal/boundary copy is also linear in input length.",
      "note": "Cached palindrome tests still scan each unseen substring, giving O(n³), unlike the authored O(n²) precomputed palindrome recurrence. The wrappers return zero for empty or singleton input.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "isPalindrome",
          "start": 40,
          "end": 47
        },
        {
          "name": "solve",
          "start": 68,
          "end": 81
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 113,
      "end": 121,
      "idea": "Cache the result of F(i), fewest palindromic segments covering suffix from i so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: F(n)=0.",
        "For an uncached state apply: For every palindromic prefix s[i..j], minimize 1+F(j+1).",
        "Store the returned value, then read F(0)−1 cuts."
      ],
      "time": "O(n³)",
      "space": "O(n²)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n³) when every computed state is cached. Each previously unseen substring can be scanned character by character, giving cubic worst-case time.",
      "spaceWhy": "The cache takes O(n²), with an additional O(n) recursion stack.",
      "note": "Cached palindrome tests still scan each unseen substring, giving O(n³), unlike the authored O(n²) precomputed palindrome recurrence. The wrappers return zero for empty or singleton input.",
      "helpers": [
        {
          "name": "checkPal",
          "start": 50,
          "end": 62
        },
        {
          "name": "solveMemo",
          "start": 94,
          "end": 111
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 127,
      "end": 151,
      "idea": "Compute F(i), fewest palindromic segments covering suffix from i in dependency order using a full table.",
      "steps": [
        "Initialize base entries: F(n)=0.",
        "Fill in this order: Backward suffix index; test every ending index. Apply For every palindromic prefix s[i..j], minimize 1+F(j+1).",
        "Read the result: F(0)−1 cuts."
      ],
      "time": "O(n³)",
      "space": "O(n²)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n³). The cache still checks each new substring by scanning it, unlike an O(1) recurrence to precompute palindromes.",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n²); no recursion stack.",
      "note": "Cached palindrome tests still scan each unseen substring, giving O(n³), unlike the authored O(n²) precomputed palindrome recurrence. The wrappers return zero for empty or singleton input.",
      "helpers": [
        {
          "name": "checkPal",
          "start": 50,
          "end": 62
        }
      ]
    }
  ],
  "dp-partition-array-max-sum": [
    {
      "id": "source-recursion",
      "name": "Plain recursion",
      "sourceName": "recursion",
      "start": 67,
      "end": 70,
      "idea": "Explore the recurrence directly for F(i), largest segment score for suffix starting at i.",
      "steps": [
        "Handle terminal states: F(n)=0.",
        "Recursively apply: For each block length ≤k, multiply running max by block length and add F(next).",
        "Return F(0); overlapping states are evaluated again."
      ],
      "time": "O(2^n)",
      "space": "O(n)",
      "timeWhy": "The recursion branches across choices in each state without storing prior results. O(2^n) is a worst-case upper bound. Each full partition is a subset of the n−1 possible boundaries; the block-length cap restricts that tree.",
      "spaceWhy": "Only the active recursive calls and local variables remain; maximum depth is O(n).",
      "note": "Running maximum and best start at zero, so negative-only inputs receive incorrect scores. Products and sums use int.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "solve",
          "start": 47,
          "end": 65
        }
      ]
    },
    {
      "id": "source-memoization",
      "name": "Top-down memoization",
      "sourceName": "memoization",
      "start": 96,
      "end": 100,
      "idea": "Cache the result of F(i), largest segment score for suffix starting at i so identical subproblems share an answer.",
      "steps": [
        "Allocate the cache and handle base states: F(n)=0.",
        "For an uncached state apply: For each block length ≤k, multiply running max by block length and add F(next).",
        "Store the returned value, then read F(0)."
      ],
      "time": "O(n·min(n,k)+n)",
      "space": "O(n+1)",
      "timeWhy": "Table initialization plus the distinct states and their transitions take O(n·min(n,k)+n) when every computed state is cached.",
      "spaceWhy": "The cache takes O(n+1), with an additional O(n) recursion stack.",
      "note": "Running maximum and best start at zero, so negative-only inputs receive incorrect scores. Products and sums use int.",
      "editorialIndex": 1,
      "helpers": [
        {
          "name": "solveMemo",
          "start": 76,
          "end": 94
        }
      ]
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 106,
      "end": 133,
      "idea": "Compute F(i), largest segment score for suffix starting at i in dependency order using a full table.",
      "steps": [
        "Initialize base entries: F(n)=0.",
        "Fill in this order: Backward suffix starts, try increasing block ends. Apply For each block length ≤k, multiply running max by block length and add F(next).",
        "Read the result: F(0)."
      ],
      "time": "O(n·min(n,k)+n)",
      "space": "O(n+1)",
      "timeWhy": "Each table state is visited once; the transition and initialization together cost O(n·min(n,k)+n).",
      "spaceWhy": "The full table and its necessary auxiliary buffers use O(n+1); no recursion stack.",
      "note": "Running maximum and best start at zero, so negative-only inputs receive incorrect scores. Products and sums use int.",
      "editorialIndex": 2
    }
  ],
  "dp-maximal-rectangle": [
    {
      "id": "source-maximalrectangle",
      "name": "Rolling histogram + nearest-smaller stacks",
      "sourceName": "maximalRectangle",
      "start": 96,
      "end": 125,
      "idea": "Maintain Histogram heights of consecutive ones at each column, and rectangle spans.",
      "steps": [
        "Initialize the state: Heights initially zero; reset to zero on a zero cell.",
        "Process every row independently with monotonic stacks. Update heights; find nearest strictly smaller bars on each side; area=height·width.",
        "Return Maximum rectangle area."
      ],
      "time": "O(RC)",
      "space": "O(C)",
      "timeWhy": "The state updates and all required preprocessing cost O(RC). Each histogram bar is pushed and popped at most once in each nearest-smaller scan.",
      "spaceWhy": "The retained values, helper arrays and any reconstruction storage take O(C). Heights, two boundary arrays and monotonic stacks each scale with the number of columns.",
      "note": "Class Solution expects character matrix with '1'/'0'. Empty outer grid handled. Zero-column reverse loop depends on unsigned-to-int conversion. The excerpt is a member of class Solution; copy the full class for standalone use.",
      "editorialIndex": 2,
      "helpers": [
        {
          "name": "findNse",
          "start": 43,
          "end": 57
        },
        {
          "name": "findPse",
          "start": 60,
          "end": 74
        },
        {
          "name": "findMax",
          "start": 77,
          "end": 91
        }
      ]
    }
  ],
  "dp-count-square-submatrices": [
    {
      "id": "source-countsquares",
      "name": "Full 2D square-ending DP",
      "sourceName": "countSquares",
      "start": 46,
      "end": 84,
      "idea": "Maintain F(r,c), largest all-one square ending at cell (r,c).",
      "steps": [
        "Initialize the state: First row/column equal the binary cells.",
        "Top to bottom, left to right. For a one cell, 1+min(up,left,diagonal); zero cell stays zero.",
        "Return Sum all F(r,c), each counts every smaller ending square."
      ],
      "time": "O(RC)",
      "space": "O(RC)",
      "timeWhy": "The state updates and all required preprocessing cost O(RC).",
      "spaceWhy": "The retained values, helper arrays and any reconstruction storage take O(RC).",
      "note": "Class Solution expects nonempty binary matrix. Sum can overflow int for sufficiently large grids. The excerpt is a member of class Solution; copy the full class for standalone use.",
      "editorialIndex": 1
    }
  ],
  "recursion-print": [
    {
      "id": "source-print",
      "name": "Global counter recursion (fixed limit)",
      "sourceName": "print",
      "start": 6,
      "end": 14,
      "idea": "Increment a shared counter until it reaches three.",
      "steps": [
        "Start with the file-global cnt initialized to zero.",
        "If cnt equals 3, stop; otherwise increment and print cnt.",
        "Call print again; unwinding performs no additional work."
      ],
      "time": "O(1) for fixed 3; O(n) if generalized",
      "space": "O(1) for fixed 3; O(n) if generalized",
      "timeWhy": "There are three printing calls and one terminating call from the initial state.",
      "spaceWhy": "Every active call has constant local state; there are four frames for the fixed limit.",
      "note": "The original is hard-coded to three and depends on global cnt. A second call without resetting cnt prints nothing. The standalone practice version accepts n.",
      "relatedOnly": true
    }
  ],
  "recursion-print-name": [
    {
      "id": "source-printn",
      "name": "Recursive name printing — incomplete return",
      "sourceName": "printN",
      "start": 4,
      "end": 10,
      "idea": "Repeat a fixed name using the recursive counter i.",
      "steps": [
        "Start at i=1, returning 1 when i exceeds n.",
        "Print the literal Dhaval and recurse with i+1.",
        "The original falls off a non-void function on the non-base path; a void signature would fit its printing purpose."
      ],
      "time": "O(n) intended",
      "space": "O(n) intended stack",
      "timeWhy": "The intended recursion prints one fixed-length literal per call. No runtime complexity guarantee applies after undefined behavior.",
      "spaceWhy": "Intended depth is n+1 with a constant-size frame.",
      "note": "The original hard-codes Dhaval, not the input word; reaching the end of an int function without returning is undefined behavior. Use the practice reference.",
      "relatedOnly": true
    }
  ],
  "recursion-print-orders": [
    {
      "id": "source-printn",
      "name": "Ascending — output on return",
      "sourceName": "printN",
      "start": 4,
      "end": 11,
      "idea": "Defer output until the smaller problem has been solved.",
      "steps": [
        "Stop when n=0.",
        "Call printN(n−1) before writing anything.",
        "Print n when the call returns; the output order is 1 through n."
      ],
      "time": "O(n) output operations",
      "space": "O(n) stack",
      "timeWhy": "One recursive call and one output operation per positive n.",
      "spaceWhy": "The descent retains n+1 frames.",
      "note": "Works for nonnegative n; the original uses spaces and trailing whitespace. The lesson also requires descending order, shown in the separate original approach."
    },
    {
      "id": "source-print1",
      "name": "Descending — output on descent",
      "sourceName": "print1",
      "start": 12,
      "end": 19,
      "idea": "Emit the current value before solving the smaller problem.",
      "steps": [
        "Stop when n=0.",
        "Print n immediately.",
        "Call print1(n−1), producing n down to 1."
      ],
      "time": "O(n) output operations",
      "space": "O(n) stack",
      "timeWhy": "Exactly n print operations and n+1 calls.",
      "spaceWhy": "Each recursive frame holds only the current integer.",
      "note": "The two functions together produce the two requested orders. The practice reference handles both lines with the specified format."
    }
  ],
  "recursion-sum-n": [
    {
      "id": "source-sumn",
      "name": "Recursive sum of first n integers",
      "sourceName": "sumN",
      "start": 4,
      "end": 7,
      "idea": "Recursively accumulate the first n integers with S(n)=n+S(n−1).",
      "steps": [
        "Return zero at n=0.",
        "Recurse with n−1 until reaching zero.",
        "Add n to the returned smaller sum on the way back."
      ],
      "time": "O(n)",
      "space": "O(n) stack",
      "timeWhy": "One smaller call and one addition per positive integer.",
      "spaceWhy": "The recursive chain has n+1 frames.",
      "note": "Requires nonnegative n and a sum fitting int; the bounded practice inputs are safe. The arithmetic formula is a distinct editorial alternative.",
      "editorialIndex": 1
    }
  ],
  "recursion-factorial": [
    {
      "id": "source-fact",
      "name": "Recursive factorial",
      "sourceName": "fact",
      "start": 4,
      "end": 7,
      "idea": "Use n! = n·(n−1)! with a base value of one.",
      "steps": [
        "Return 1 at n=0 or n=1.",
        "Recursively calculate fact(n−1).",
        "Multiply by n while unwinding."
      ],
      "time": "O(n)",
      "space": "O(n) stack",
      "timeWhy": "One multiplication per level; only one recursive branch.",
      "spaceWhy": "All active calls retain their n values until the smaller factorial returns.",
      "note": "Original returns int (13! overflows typical 32-bit int). The practice reference uses long long for 0≤n≤20.",
      "editorialIndex": 0
    }
  ],
  "recursion-fibonacci": [
    {
      "id": "source-fibo",
      "name": "Naive branching Fibonacci",
      "sourceName": "fibo",
      "start": 4,
      "end": 10,
      "idea": "Use F(n)=F(n−1)+F(n−2) without caching.",
      "steps": [
        "Return 0 or 1 for the two bases.",
        "Evaluate both smaller Fibonacci calls.",
        "Add their results; identical subproblems are recomputed."
      ],
      "time": "Θ(φ^n), O(2^n) upper bound",
      "space": "O(n) stack",
      "timeWhy": "The call-count recurrence follows Fibonacci growth; φ=(1+√5)/2.",
      "spaceWhy": "Depth follows the longest chain of n−1 reductions, not the total number of calls.",
      "note": "Computes the exact value only while it fits int (up to F(46) for typical 32-bit int). Exponential runtime is impractical for large n. The memoized reference is separate.",
      "editorialIndex": 0
    }
  ],
  "recursion-palindrome": [
    {
      "id": "source-palin",
      "name": "Reverse a copy — comparison",
      "sourceName": "palin",
      "start": 4,
      "end": 8,
      "idea": "Compare the word with a reversed copy.",
      "steps": [
        "Copy s to rev.",
        "Reverse rev using paired swaps inside std::reverse.",
        "Compare rev with the unchanged s."
      ],
      "time": "O(n)",
      "space": "O(n) copy",
      "timeWhy": "Copying, reversing and comparing each take linear time.",
      "spaceWhy": "The copy stores n characters; the reverse operation needs constant extra state.",
      "note": "This is not recursive; the recursive two-index reference remains separately selectable. Comparisons are case-sensitive.",
      "editorialIndex": 0
    }
  ],
  "recursion-normalized-palindrome": [
    {
      "id": "source-ispalindrome",
      "name": "Normalize and reverse a copy",
      "sourceName": "isPalindrome",
      "start": 16,
      "end": 28,
      "idea": "Filter and lowercase the text, then compare with its reversal.",
      "steps": [
        "Lowercase each character in the copied input.",
        "Remove non-alphanumeric characters with remove_if and erase.",
        "Print diagnostic text, copy the normalized value, reverse it and compare."
      ],
      "time": "O(n)",
      "space": "O(n) copies",
      "timeWhy": "Lowercasing, compaction, copying, reversal and comparison are each linear.",
      "spaceWhy": "The parameter and reversed copy can both store n characters.",
      "note": "Not recursive, and the diagnostic output differs from the judge contract. ctype calls require unsigned-char values or EOF; the printable ASCII exercise is within that domain. The recursive reference stays separate.",
      "relatedOnly": true
    }
  ],
  "recursion-reverse-array": [
    {
      "id": "source-reversea",
      "name": "Iterative two-pointer reversal",
      "sourceName": "reverseA",
      "start": 4,
      "end": 16,
      "idea": "Swap outer elements while narrowing the interval.",
      "steps": [
        "Set low to zero and high to the last index.",
        "Swap a[low] and a[high]; advance both pointers inward.",
        "Print the mutated array after the pointers cross."
      ],
      "time": "O(n)",
      "space": "O(1) auxiliary",
      "timeWhy": "At most floor(n/2) swaps followed by a linear printing loop.",
      "spaceWhy": "Two indices and a temporary swap value, with no second array.",
      "note": "The function mutates the caller array and prints it. Nonempty inputs are assumed by the exercise; empty size minus one uses unsigned arithmetic before conversion to int.",
      "editorialIndex": 0
    },
    {
      "id": "source-rev",
      "name": "Standard-library reversal",
      "sourceName": "rev",
      "start": 18,
      "end": 25,
      "idea": "Delegate in-place reversal to std::reverse.",
      "steps": [
        "Pass the entire iterator range to std::reverse.",
        "The operation swaps corresponding positions from both ends.",
        "Print the now-reversed array."
      ],
      "time": "O(n)",
      "space": "O(1) auxiliary",
      "timeWhy": "std::reverse performs exactly floor(n/2) swaps on the vector; output traverses n items.",
      "spaceWhy": "No second container and a constant-size iterator/swap state.",
      "note": "Mutation and printing are intentional. This is an iterative library operation, not the recursive lesson implementation."
    }
  ],
  "recursion-atoi": [
    {
      "id": "source-recursion",
      "name": "Recursive digit scanner",
      "sourceName": "recursion",
      "start": 17,
      "end": 35,
      "idea": "Carry the magnitude, sign and next index through a recursive helper.",
      "steps": [
        "Skip spaces and consume at most one optional sign.",
        "For each digit, extend magnitude by base ten and check the signed int bounds.",
        "Stop at a nondigit or end and return the clamped signed value."
      ],
      "time": "O(n)",
      "space": "O(n) copy + stack",
      "timeWhy": "The wrapper scans leading spaces and the helper visits each remaining digit at most once; overflow stops the scan.",
      "spaceWhy": "The wrapper copies s once, while the helper shares it by reference and uses O(n) frames.",
      "note": "The function accepts leading spaces, but the original driver reads only one token. ASCII input makes isdigit safe. The helper clamps before recursing beyond int range.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 15
        }
      ]
    }
  ],
  "recursion-power": [
    {
      "id": "source-recursion",
      "name": "Exponentiation by squaring",
      "sourceName": "recursion",
      "start": 17,
      "end": 24,
      "idea": "Reduce the exponent by half; reuse the returned half-power.",
      "steps": [
        "Handle a negative exponent using the reciprocal of a positive power.",
        "Return 1 for exponent zero and x for exponent one.",
        "Square the half-power; multiply once by x for odd exponents."
      ],
      "time": "O(log(|n|+1)+1)",
      "space": "O(log(|n|+1)+1) stack",
      "timeWhy": "Only one call on floor(|n|/2) per level with constant multiplication work.",
      "spaceWhy": "One frame per halving level.",
      "note": "Uses double and platform-dependent long. Negating LONG_MIN overflows; zero with a negative exponent is outside the practice domain. Inputs within the specified bounds avoid those issues.",
      "editorialIndex": 1,
      "helpers": [
        {
          "name": "power",
          "start": 4,
          "end": 14
        }
      ]
    }
  ],
  "recursion-good-numbers": [
    {
      "id": "source-recursion",
      "name": "Modular binary exponentiation",
      "sourceName": "recursion",
      "start": 81,
      "end": 87,
      "idea": "Multiply the counts of even and odd positions modulo M.",
      "steps": [
        "Compute even=(n+1)/2 and odd=n/2 for nonnegative n.",
        "Use modular exponentiation by squaring to compute 5^even and 4^odd.",
        "Multiply both residues and reduce modulo 1,000,000,007."
      ],
      "time": "O(log(n+1)+1)",
      "space": "O(log(n+1)+1) stack",
      "timeWhy": "Two sequential halving recurrences; all residue multiplications are constant-width.",
      "spaceWhy": "Only the deeper of the two sequential power calls is active at once.",
      "note": "The power excerpt depends on the file-level long long MOD. Products of residues fit signed 64-bit. Extreme LLONG_MAX would overflow n+1, outside the stated domain.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "power",
          "start": 66,
          "end": 79
        }
      ]
    }
  ],
  "recursion-sort-stack": [
    {
      "id": "source-sortstack",
      "name": "Recursive sort with stack copies",
      "sourceName": "sortStack",
      "start": 21,
      "end": 33,
      "idea": "Remove the current top, solve the smaller stack, then reinsert the saved item.",
      "steps": [
        "Stop at stack size one; pop the top of a larger stack.",
        "Recurse on the remaining stack; insert the saved value above all values ≤ it by temporarily removing larger tops.",
        "Restore removed tops; return the entire stack by value."
      ],
      "time": "O(n³) worst case including returned copies",
      "space": "O(n) auxiliary (plus returned stack)",
      "timeWhy": "A helper can unwind through O(n) levels, copying a stack of O(n) elements at each return. Summing O(j²) across stack sizes j gives O(n³); mutations alone would take O(n²).",
      "spaceWhy": "All recursion levels share one mutable stack. O(n) pending frames and at most O(n) elements in temporary return copies are live at once.",
      "note": "Original size-one base omits the empty stack case, so calling it on an empty stack accesses top() illegally. Returned stack copies add cost even when ignored. The reference handles empty inputs and avoids these copies.",
      "helpers": [
        {
          "name": "insert",
          "start": 4,
          "end": 19
        }
      ],
      "relatedOnly": true
    }
  ],
  "recursion-reverse-stack": [
    {
      "id": "source-reversestack",
      "name": "Recursive reversal with stack copies",
      "sourceName": "reverseStack",
      "start": 21,
      "end": 33,
      "idea": "Remove the current top, solve the smaller stack, then reinsert the saved item.",
      "steps": [
        "Stop at stack size one; pop the top of a larger stack.",
        "Recurse on the remaining stack; move the saved value to the bottom by temporarily removing all remaining tops.",
        "Restore removed tops; return the entire stack by value."
      ],
      "time": "O(n³) worst case including returned copies",
      "space": "O(n) auxiliary (plus returned stack)",
      "timeWhy": "A helper can unwind through O(n) levels, copying a stack of O(n) elements at each return. Summing O(j²) across stack sizes j gives O(n³); mutations alone would take O(n²).",
      "spaceWhy": "All recursion levels share one mutable stack. O(n) pending frames and at most O(n) elements in temporary return copies are live at once.",
      "note": "Original size-one base omits the empty stack case, so calling it on an empty stack accesses top() illegally. Returned stack copies add cost even when ignored. The reference handles empty inputs and avoids these copies.",
      "helpers": [
        {
          "name": "insert",
          "start": 4,
          "end": 19
        }
      ],
      "relatedOnly": true
    }
  ],
  "recursion-binary-strings": [
    {
      "id": "source-solve",
      "name": "Include-first binary strings (1 before 0)",
      "sourceName": "solve",
      "start": 42,
      "end": 57,
      "idea": "Extend a copied prefix, never appending zero after zero.",
      "steps": [
        "When no positions remain, print the current string.",
        "Always try appending 1 first.",
        "Append 0 only if the prefix is empty or ends in 1."
      ],
      "time": "O(n·F(n+2))",
      "space": "O(n²) live copied strings",
      "timeWhy": "The number of length-n strings is F(n+2). Prefix copies and writing full strings each cost at most O(n).",
      "spaceWhy": "Every active frame owns a prefix of growing length, summing 0+1+…+n characters.",
      "note": "The original prints in 1-first order, not the lexicographic order required by the practice task. It does not accumulate a result array.",
      "relatedOnly": true
    }
  ],
  "recursion-power-set": [
    {
      "id": "source-allpossiblestrings",
      "name": "Include/exclude and lexicographic sort",
      "sourceName": "AllPossibleStrings",
      "start": 99,
      "end": 111,
      "idea": "Enumerate all nonempty index subsequences and sort the stored strings.",
      "steps": [
        "Choose the current character by appending it to current and recursing.",
        "Undo the append, then recurse without that character; store nonempty leaves.",
        "Sort the collected strings and return them."
      ],
      "time": "O(n²·2^n) worst case",
      "space": "O(n) auxiliary + O(n·2^n) results",
      "timeWhy": "2^n leaves copy up to n characters; sorting up to 2^n strings takes O(n·2^n) comparisons of up to n characters.",
      "spaceWhy": "The mutable path and recursion depth are linear. Stored strings can contain Θ(n·2^n) characters.",
      "note": "Equal characters at different positions generate repeated strings. Empty subsequence is discarded. Sort is required for the requested order.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 71,
          "end": 96
        }
      ]
    }
  ],
  "recursion-subsequence-sum": [
    {
      "id": "source-checksubsequencesum",
      "name": "Include/exclude existence (short circuit)",
      "sourceName": "checkSubsequenceSum",
      "start": 96,
      "end": 99,
      "idea": "Track the remaining sum and return whether any index selection attains it.",
      "steps": [
        "At the end, return whether the remaining sum equals zero.",
        "Try taking arr[i], subtracting it from the remaining target.",
        "If that branch fails, skip arr[i]; logical OR returns immediately on success."
      ],
      "time": "O(2^n) worst case",
      "space": "O(n) stack",
      "timeWhy": "At most two calls per index; successful include branches can avoid later work.",
      "spaceWhy": "Only index, remaining sum and shared input reference are stored per active frame.",
      "note": "The full original file does not compile: it combines two programs, with conflicting helper return types and duplicate main definitions. This first wrapper and its exact helper can be compiled in isolation.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 85,
          "end": 93
        }
      ]
    },
    {
      "id": "source-countsubsequencesum",
      "name": "Related: count all matching selections",
      "sourceName": "countSubsequenceSum",
      "start": 242,
      "end": 246,
      "idea": "Sum the counts rather than short-circuiting on one valid selection.",
      "steps": [
        "Return 1 for a zero remainder at the end, 0 otherwise.",
        "Take the current value and recursively count matching suffixes.",
        "Skip the current value and add both counts."
      ],
      "time": "Θ(2^n)",
      "space": "O(n) stack",
      "timeWhy": "Both branches are evaluated at every nonterminal index, even if a match is already found.",
      "spaceWhy": "The longest chain advances one index per call.",
      "note": "This second original program answers counting, not existence. The combined file has conflicting helper return types and duplicate main definitions; isolate these two functions to use them.",
      "helpers": [
        {
          "name": "helper",
          "start": 219,
          "end": 239
        }
      ],
      "relatedOnly": true
    }
  ],
  "recursion-count-subsequence-sum": [
    {
      "id": "source-countsubsequencesum",
      "name": "Recursive count of index selections",
      "sourceName": "countSubsequenceSum",
      "start": 104,
      "end": 107,
      "idea": "Return the number of leaves with remaining sum zero.",
      "steps": [
        "At i=n, return 1 exactly when the remaining sum equals zero.",
        "Recursively count choices that take arr[i] and subtract it.",
        "Add the count for skipping arr[i], including empty or duplicate-valued selections."
      ],
      "time": "Θ(2^n)",
      "space": "O(n) stack",
      "timeWhy": "Every index has two choices so exactly 2^n leaves are visited.",
      "spaceWhy": "The shared vector is not copied; depth is n+1.",
      "note": "Counts indices rather than distinct value sequences. Signed int limits counts and arithmetic beyond the lesson bounds.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 91,
          "end": 101
        }
      ]
    }
  ],
  "backtracking-all-target-subsequences": [
    {
      "id": "source-generatesubsequencesum",
      "name": "All matching paths (include first)",
      "sourceName": "generateSubsequenceSum",
      "start": 24,
      "end": 30,
      "idea": "Keep the chosen values and running sum while exploring each index.",
      "steps": [
        "At a leaf, test sum==target and print the selected elements on success.",
        "Append arr[i] and explore the include branch.",
        "Undo the append and explore exclusion to enumerate every match."
      ],
      "time": "O(2^n+nR), R matching paths",
      "space": "O(n) path + stack",
      "timeWhy": "At most 2^n leaves; printing R paths costs up to nR additional operations.",
      "spaceWhy": "A single mutable vector contains at most n items, and each call advances its index.",
      "note": "Original prints bare values and trailing spaces, no NONE marker or explicit empty brackets. It restores the vector after every include branch.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 22
        }
      ]
    }
  ],
  "backtracking-first-target-subsequence": [
    {
      "id": "source-generatesubsequencesum",
      "name": "First matching path (short circuit)",
      "sourceName": "generateSubsequenceSum",
      "start": 28,
      "end": 33,
      "idea": "Keep the chosen values and running sum while exploring each index.",
      "steps": [
        "At a leaf, test sum==target and print the selected elements on success.",
        "Append arr[i] and explore the include branch; return true immediately if it succeeds.",
        "Undo the append and explore exclusion; propagate the first success."
      ],
      "time": "O(2^n+n) worst case",
      "space": "O(n) path + stack",
      "timeWhy": "At most 2^n leaves; only one length-at-most-n path is printed.",
      "spaceWhy": "A single mutable vector contains at most n items, and each call advances its index.",
      "note": "Original prints bare values and trailing spaces, no NONE marker or explicit empty brackets. The successful include path may remain in the local vector, which is not reused after the early return.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 4,
          "end": 26
        }
      ]
    }
  ],
  "backtracking-combination-sum": [
    {
      "id": "source-combinationsum",
      "name": "Unbounded take/skip search",
      "sourceName": "combinationSum",
      "start": 109,
      "end": 116,
      "idea": "The take branch keeps the candidate index, allowing reuse.",
      "steps": [
        "At i=n, store the current combination only if target is zero and the path is nonempty.",
        "If a[i] fits the remainder, append it and recurse with the same i and reduced target.",
        "Undo the append and skip to i+1."
      ],
      "time": "O(2^(n+D)+D·R) loose bound",
      "space": "O(n+D) auxiliary + O(D·R) results",
      "timeWhy": "For positive candidates D=floor(T/min(a)); each take reduces available depth D and each skip advances i. There are at most 2^(n+D+1) calls, plus copies of R results.",
      "spaceWhy": "The path stores at most D values; live recursion includes up to n skips and D takes.",
      "note": "Positive distinct candidates are required (zero can cause infinite recursion). The original excludes the empty solution at target zero and uses input order; the reference supports target zero and lexicographic order.",
      "helpers": [
        {
          "name": "helper",
          "start": 89,
          "end": 107
        }
      ],
      "relatedOnly": true
    }
  ],
  "backtracking-combination-sum-ii": [
    {
      "id": "source-combinationsum2",
      "name": "Sorted one-use duplicate-skipping search",
      "sourceName": "combinationSum2",
      "start": 132,
      "end": 142,
      "idea": "Choose each index at most once and skip equal siblings.",
      "steps": [
        "Sort candidates, then start at index zero with the target.",
        "At each depth, skip equal sibling values and break if the next value exceeds the remaining target.",
        "Take the chosen value, recurse from i+1, then pop; store immediately when target is zero."
      ],
      "time": "O(n·2^n+n log n)",
      "space": "O(n) auxiliary + O(n·R) results",
      "timeWhy": "At most 2^n index selections, with up to n scans or output-copy operations per state; initial sort costs O(n log n).",
      "spaceWhy": "The shared mutable path and recursion stack are at most n; returned R combinations each contain at most n values.",
      "note": "The input vector is sorted in place. Pruning assumes nonnegative candidates (the lesson requires positive ones). Target zero produces the empty combination.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 112,
          "end": 131
        }
      ]
    }
  ],
  "backtracking-subset-sums": [
    {
      "id": "source-subsetsums",
      "name": "Include/exclude sums with sort",
      "sourceName": "subsetSums",
      "start": 98,
      "end": 107,
      "idea": "Enumerate one scalar total per index subset.",
      "steps": [
        "Start at sum zero and index zero.",
        "Recursively visit include (sum+a[i]) and exclude (sum) branches.",
        "Append at each leaf and sort the 2^n scalar totals."
      ],
      "time": "O(n·2^n) for n≥1",
      "space": "O(n) auxiliary + Θ(2^n) results",
      "timeWhy": "The complete tree visits Θ(2^n) nodes and sorting M=2^n sums is O(M log M); sorting may take less time on some inputs.",
      "spaceWhy": "Depth plus sort stack are O(n); result memory contains exactly 2^n sums.",
      "note": "Includes the empty subset and repeated totals; int sums require representable arithmetic. The tree does not allocate full subsets.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 81,
          "end": 95
        }
      ]
    }
  ],
  "backtracking-unique-subsets": [
    {
      "id": "source-bruteforce",
      "name": "Enumerate then deduplicate with set",
      "sourceName": "bruteForce",
      "start": 98,
      "end": 122,
      "idea": "Generate every index subset, then collapse equal value sequences using an ordered set.",
      "steps": [
        "Sort the input and enumerate all take/skip subsets into ans.",
        "Insert each stored vector into a set; vector comparisons are lexicographic.",
        "Clear ans, copy the distinct vectors back from the ordered set, return ans."
      ],
      "time": "O(n²·2^n+n log n)",
      "space": "O(n·2^n) peak including intermediate and returned subsets",
      "timeWhy": "Insertion into a set of up to 2^n keys needs O(n) comparisons, each up to O(n); generation and copies cost O(n·2^n).",
      "spaceWhy": "All index subsets exist in ans while the set is built; both may store exponentially many elements.",
      "note": "Mutates input order via sorting. Duplicate-index subsets are generated before deduplication, so intermediate cost remains exponential even if few distinct subsets exist.",
      "helpers": [
        {
          "name": "helper1",
          "start": 74,
          "end": 95
        }
      ]
    },
    {
      "id": "source-optimal",
      "name": "Sorted DFS — skip equal siblings",
      "sourceName": "optimal",
      "start": 147,
      "end": 158,
      "idea": "Construct each unique value sequence directly.",
      "steps": [
        "Sort nums and append the current path as a valid subset.",
        "Loop over indices at or after ind; skip equal values only when i>ind.",
        "Append nums[i], recurse from i+1, and pop before the next sibling."
      ],
      "time": "O(n log n+n·U), U distinct subsets",
      "space": "O(n) auxiliary + O(n·U) results",
      "timeWhy": "There are U distinct paths; each node scans at most n candidates and copies a path of at most n elements into results.",
      "spaceWhy": "One shared path has at most n elements; recursion length is n. Stored U subsets may each contain n values.",
      "note": "Sorting mutates nums. Equal values can still appear together if selected at different depths. Includes the empty subset.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper2",
          "start": 130,
          "end": 144
        }
      ]
    }
  ],
  "backtracking-permutations": [
    {
      "id": "source-frequencymethod",
      "name": "Used-position backtracking",
      "sourceName": "frequencyMethod",
      "start": 99,
      "end": 110,
      "idea": "Select each unused input position into a separate path.",
      "steps": [
        "Allocate a frequency vector of n zero flags.",
        "Loop over all n positions; append and mark an unused position, then recurse.",
        "Store a full path; undo each flag and appended value on return."
      ],
      "time": "Θ(n·n!) for n≥1",
      "space": "O(n) auxiliary + Θ(n·n!) results",
      "timeWhy": "There are n! leaf arrangements of positions; each leaf copies n integers. Candidate scans and swaps do not exceed O(n·n!).",
      "spaceWhy": "The current path, frequency vector and recursive frames each require O(n).",
      "note": "Does not mutate nums; repeated values at different indices yield duplicate value permutations. Neither method guarantees lexicographic output for unsorted input, unlike the practice reference.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper1",
          "start": 67,
          "end": 96
        }
      ]
    },
    {
      "id": "source-swappingmethod",
      "name": "In-place swapping backtracking",
      "sourceName": "swappingMethod",
      "start": 142,
      "end": 149,
      "idea": "Fix each prefix position by swapping every remaining element into it.",
      "steps": [
        "Start at ind=0 with the original array.",
        "Swap each candidate at i≥ind into ind, recurse with ind+1.",
        "Copy the full array at the leaf; swap back after each branch."
      ],
      "time": "Θ(n·n!) for n≥1",
      "space": "O(n) auxiliary + Θ(n·n!) results",
      "timeWhy": "There are n! leaf arrangements of positions; each leaf copies n integers. Candidate scans and swaps do not exceed O(n·n!).",
      "spaceWhy": "Only n recursive frames are needed besides the input; no visited array or separate path.",
      "note": "Mutates the input transiently, then restores it. Repeated values produce duplicate permutations. Neither method guarantees lexicographic output for unsorted input, unlike the practice reference.",
      "helpers": [
        {
          "name": "helper2",
          "start": 119,
          "end": 139
        }
      ]
    }
  ],
  "backtracking-combination-sum-iii": [
    {
      "id": "source-combinationsum3",
      "name": "Bounded take/skip from 1 through 9",
      "sourceName": "combinationSum3",
      "start": 89,
      "end": 105,
      "idea": "Select exactly k distinct increasing values summing to the target.",
      "steps": [
        "Build the fixed candidate list 1 through 9.",
        "Store a path when its length is k and its remaining sum is zero; stop if exhausted, too long or negative remainder.",
        "Take the next value and recurse with reduced sum; undo and explore skip."
      ],
      "time": "O(9·2^9) upper bound",
      "space": "O(9) auxiliary + O(k·R) results",
      "timeWhy": "There are at most 2^9 index choices; copying successful length-k paths adds at most 9 per leaf.",
      "spaceWhy": "The fixed list, current path and recursion each fit at most nine elements or levels.",
      "note": "The candidate universe is fixed, so these are constant bounds in terms of unconstrained input size. Paths longer than k are pruned one level after reaching k; valid results are unaffected.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 58,
          "end": 86
        }
      ]
    }
  ],
  "backtracking-phone-letters": [
    {
      "id": "source-lettercombinations",
      "name": "Keypad Cartesian product",
      "sourceName": "letterCombinations",
      "start": 79,
      "end": 108,
      "idea": "Generate a word by choosing a letter for every digit.",
      "steps": [
        "Create the eight digit-to-letter groups; return empty results for empty digits.",
        "At index ind, append each letter of its mapped group and recurse.",
        "Store the complete word and pop each appended letter on return."
      ],
      "time": "Θ(d·P), P product of group sizes (≤4^d)",
      "space": "O(d) auxiliary + Θ(d·P) results",
      "timeWhy": "All d-letter combinations are emitted; each internal branch takes constant path work and each leaf copies d characters.",
      "spaceWhy": "The group list, shared prefix and recursion depth are linear in digits, excluding results.",
      "note": "Nonempty valid digits 2–9 produce lexicographic combinations. Invalid digits create an empty group, producing no combinations. Fixed keypad map has constant size.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 55,
          "end": 76
        }
      ]
    }
  ],
  "backtracking-parentheses": [
    {
      "id": "source-generateparenthesis",
      "name": "Balanced-prefix backtracking",
      "sourceName": "generateParenthesis",
      "start": 126,
      "end": 135,
      "idea": "Generate only prefixes that can become balanced.",
      "steps": [
        "Start with zero open and closed parentheses.",
        "Append ( only while open<n; append ) only while close<open.",
        "Pop on backtrack; copy a full path at length 2n."
      ],
      "time": "Θ(n·C_n) for n≥1, C_n Catalan number",
      "space": "O(n) auxiliary + Θ(n·C_n) results",
      "timeWhy": "Every valid prefix extends to a balanced leaf, and all C_n leaves copy 2n characters. Number of prefix visits is at most (2n+1)C_n.",
      "spaceWhy": "The mutable prefix and at most 2n+1 recursive frames are linear.",
      "note": "Open-first branch order yields lexicographic output; n=0 returns a single empty string, though the practice domain starts at one.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 89,
          "end": 123
        }
      ]
    }
  ],
  "backtracking-palindrome-partitions": [
    {
      "id": "source-partition",
      "name": "Palindrome-prefix partition search",
      "sourceName": "partition",
      "start": 155,
      "end": 164,
      "idea": "At each boundary, choose every palindromic prefix of the remaining suffix.",
      "steps": [
        "Start at ind=0 and stop with a copied path at ind=n.",
        "For each end i≥ind, call isPalindrome on the range; append the substring only if valid.",
        "Recurse from i+1, then remove the appended piece."
      ],
      "time": "O(n·2^n) worst-case upper bound",
      "space": "O(n) auxiliary + O(n·R) results",
      "timeWhy": "There are at most 2^(i−1) paths reaching index i; total candidate tests sum to O(2^n). Each check copies the full n-character input and scans at most n characters.",
      "spaceWhy": "The path pieces total at most n characters, stack depth is n, and the by-value palindrome helper copy is transient (it returns before recursion).",
      "note": "isPalindrome takes the whole string by value on each check; this adds a copy even for a short range. The original does not cache palindrome answers.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "isPalindrome",
          "start": 111,
          "end": 121
        },
        {
          "name": "helper",
          "start": 124,
          "end": 152
        }
      ]
    }
  ],
  "backtracking-n-queens": [
    {
      "id": "source-solvenqueens",
      "name": "Column-wise board scan",
      "sourceName": "solveNQueens",
      "start": 171,
      "end": 188,
      "idea": "Place one queen in each successive column and check attacks to the left.",
      "steps": [
        "Construct an n×n board of dots.",
        "For each row in the current column, inspect the left row and both left diagonals.",
        "Place Q, recurse on the next column, remove Q; copy the complete board at col=n."
      ],
      "time": "O(n²·n!) upper bound",
      "space": "O(n²) auxiliary + O(n²·Q) results",
      "timeWhy": "At most O(n!) valid partial row arrangements; each scans n rows with O(n) attack checks. Each of Q successful boards costs O(n²) to copy.",
      "spaceWhy": "The board occupies n² characters and search has n recursive levels. Stored boards use n² characters each.",
      "note": "The source stores full boards and scans attacks, unlike the row-wise occupied-column/diagonal reference. Convert boards to 1-based columns and sort for the judge format.",
      "helpers": [
        {
          "name": "isSafe",
          "start": 115,
          "end": 149
        },
        {
          "name": "helper",
          "start": 151,
          "end": 169
        }
      ]
    }
  ],
  "backtracking-rat-maze": [
    {
      "id": "source-ratinmaze",
      "name": "Simple-path DFS with copied prefixes",
      "sourceName": "ratInMaze",
      "start": 155,
      "end": 165,
      "idea": "Explore all open D,L,R,U neighbors that are not on the active path.",
      "steps": [
        "Allocate an n×n visited grid; begin at an open top-left cell.",
        "Before descending, mark the current cell; append the direction to a copied path.",
        "Unmark after each recursive call and store the path on reaching the destination."
      ],
      "time": "O(N·3^N) loose upper bound, N=n²",
      "space": "O(N²) auxiliary + O(N·R) results",
      "timeWhy": "At the root there are at most four moves; excluding the immediate predecessor leaves at most three choices afterward. Each call copies at most N characters.",
      "spaceWhy": "Visited uses N cells, recursion has depth at most N, and active path copies total O(N²).",
      "note": "The grid must be nonempty and square. Marks are per-path rather than global. Returns an empty string for an open 1×1 maze; the reference prints EMPTY. Results follow D,L,R,U order.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 100,
          "end": 154
        }
      ]
    }
  ],
  "backtracking-graph-coloring": [
    {
      "id": "source-graphcoloring",
      "name": "Adjacency-list coloring backtracking",
      "sourceName": "graphColoring",
      "start": 149,
      "end": 175,
      "idea": "Color vertices in index order and test only their incident edges.",
      "steps": [
        "Construct undirected adjacency lists and initialize all colors to zero.",
        "For the current vertex, try colors 1..m; reject a color used by any neighbor.",
        "Assign and recurse; return true on a full coloring, otherwise reset the color."
      ],
      "time": "O(n+e+n(Δ+1)·m^n) upper bound",
      "space": "O(n+e) auxiliary",
      "timeWhy": "Building adjacency costs O(n+e); there are at most m^i states at depth i with m candidate neighbor scans each. A uniform bound is O(n(Δ+1)m^n), including m=1.",
      "spaceWhy": "Adjacency stores 2e entries, and color vector plus recursive frames are O(n).",
      "note": "Methods belong to class Solution; use the full class when compiling. Input must be an undirected loop-free graph with valid vertex indices; self-loops are outside the contract.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "isSafe",
          "start": 92,
          "end": 106
        },
        {
          "name": "helper",
          "start": 109,
          "end": 146
        }
      ]
    }
  ],
  "backtracking-sudoku": [
    {
      "id": "source-solvesudoku",
      "name": "First-empty-cell backtracking (unvalidated)",
      "sourceName": "solveSudoku",
      "start": 150,
      "end": 153,
      "idea": "Try digits at the first blank until no blanks remain.",
      "steps": [
        "Scan for the first dot in row-major order.",
        "For each digit 1..9, scan its row, column and 3×3 box; place if legal.",
        "Recurse, clearing failed guesses. Return success when no dots remain; the wrapper discards the boolean."
      ],
      "time": "O(81·9^b) loose bound, b blanks",
      "space": "O(b) stack on fixed 9×9 board",
      "timeWhy": "Each node scans at most 81 cells and tests up to nine constant-size neighborhoods, with depth bounded by the blank count.",
      "spaceWhy": "Uses the existing board for guesses and one frame per blank.",
      "note": "Does not validate givens, so an already filled invalid board is accepted by the helper. The void wrapper ignores failure; the practice reference checks givens and reports NONE.",
      "helpers": [
        {
          "name": "isSafe",
          "start": 78,
          "end": 109
        },
        {
          "name": "helper",
          "start": 112,
          "end": 147
        }
      ],
      "relatedOnly": true
    }
  ],
  "backtracking-word-search": [
    {
      "id": "source-exist",
      "name": "Four-neighbor DFS with copied word",
      "sourceName": "exist",
      "start": 139,
      "end": 167,
      "idea": "Temporarily replace the current cell to forbid reuse, searching from each matching start.",
      "steps": [
        "For each cell matching the first character, call helper with index zero.",
        "Reject invalid coordinates and mismatches; mark the cell with # and explore four neighbors for the next character.",
        "Restore the original character before returning the short-circuit OR result."
      ],
      "time": "O(r·c·L·4^L) loose bound",
      "space": "O(L²) live word copies + O(L) stack",
      "timeWhy": "Each of r·c starts can branch four ways for L levels; each recursive invocation copies the full L-character word.",
      "spaceWhy": "At most L+1 calls are active, each retaining its own word copy. The grid is reused.",
      "note": "The board is restored even after success. Empty board or word is outside the lesson contract; # must not be a valid word character or a matching cell marker. The reference avoids repeated word copies.",
      "helpers": [
        {
          "name": "helper",
          "start": 95,
          "end": 136
        }
      ]
    }
  ],
  "backtracking-word-break": [
    {
      "id": "source-wordbreak",
      "name": "Unmemoized suffix backtracking",
      "sourceName": "wordBreak",
      "start": 134,
      "end": 148,
      "idea": "Test successive prefixes of the remaining suffix using a hash-set dictionary.",
      "steps": [
        "Build a hash set of dictionary words.",
        "From index ind, extend curr by each next character and look up the prefix.",
        "Recurse after each dictionary match; stop at the first successful full segmentation."
      ],
      "time": "O(D + L²·2^L) expected upper bound",
      "space": "O(D+L²) auxiliary",
      "timeWhy": "D is total dictionary characters. There are at most 2^L suffix-cut paths, each can scan L characters and hash prefixes of up to L length. Worst-case hash collisions can increase lookup cost.",
      "spaceWhy": "The dictionary uses O(D) characters plus entry overhead. Each active call copies the length-L input and retains a prefix, with at most L+1 levels.",
      "note": "Overlapping suffix states are not memoized, so repeated failed prefixes can cause exponential exploration. The independent practice reference caches the starting index.",
      "helpers": [
        {
          "name": "helper",
          "start": 98,
          "end": 131
        }
      ]
    }
  ],
  "backtracking-expression-operators": [
    {
      "id": "source-addoperators",
      "name": "Operator insertion with last-term precedence",
      "sourceName": "addOperators",
      "start": 207,
      "end": 220,
      "idea": "Carry the running expression value and its last signed multiplicative term.",
      "steps": [
        "Choose the next numeric token; reject multi-digit tokens starting with 0.",
        "For the first token, initialize value and last term without an operator. For later tokens try +, − and *.",
        "For multiplication update value to value−prev+prev·token and prev to prev·token. Store full expressions matching target."
      ],
      "time": "O(L·4^L) upper bound",
      "space": "O(L²) auxiliary + O(L·R) results",
      "timeWhy": "Each digit gap is concatenation or one of three operators (at most 4^(L−1) expressions); total prefix/token exploration and by-value string creation cost at most O(L·4^L).",
      "spaceWhy": "The recursion has O(L) levels, each carrying copies of num and curr of length O(L); returned R expressions have length O(L).",
      "note": "The original uses platform-dependent long for value and token, and long long for prev. Nine-digit lesson inputs fit ordinary 32-bit signed ranges, but wider inputs can overflow; the reference uses long long and sorts output explicitly.",
      "editorialIndex": 0,
      "helpers": [
        {
          "name": "helper",
          "start": 118,
          "end": 204
        }
      ]
    }
  ],
  "bubble-sort": [
    {
      "id": "source-bubble",
      "name": "Adjacent swaps with early exit",
      "sourceName": "bubble",
      "start": 4,
      "end": 25,
      "idea": "Move the maximum remaining element to its final position during each pass; stop when no swap occurs.",
      "steps": [
        "Start with the entire array as the unsorted prefix, ending at i=n−1.",
        "Compare adjacent values up to i; swap only strict inversions, setting ISswap to one.",
        "Print the flag, stop if it is zero, or shrink the prefix by one."
      ],
      "time": "Θ(n) best; Θ(n²) average/worst",
      "space": "O(1) auxiliary",
      "timeWhy": "A sorted input needs one linear pass. Random distinct values have Θ(n²) expected inversions; reverse order needs n(n−1)/2 swaps. The debug printing adds at most O(n) output operations.",
      "spaceWhy": "Only loop indices, a flag and a temporary swap value are needed.",
      "note": "Stable: equal neighbors never swap. The original prints a diagnostic flag per pass, so its output is not judge-compatible (even a sorted input prints 0). The practice reference omits diagnostics. The original driver uses a nonstandard C++ variable-length array (VLA).",
      "relatedOnly": true
    }
  ],
  "selection-sort": [
    {
      "id": "source-selection",
      "name": "Minimum selection with unconditional exchange",
      "sourceName": "selection",
      "start": 4,
      "end": 19,
      "idea": "Grow a sorted prefix by moving the smallest remaining value to its starting position.",
      "steps": [
        "Set minIndex to i, the first unsorted index.",
        "Scan the entire suffix for a strictly smaller value and update minIndex.",
        "Exchange a[i] and a[minIndex], even if the indices are equal. Repeat for the next position."
      ],
      "time": "Θ(n²) best/average/worst",
      "space": "O(1) auxiliary",
      "timeWhy": "Each suffix is fully scanned: exactly n(n−1)/2 comparisons and n−1 exchanges for n≥1, even when sorted.",
      "spaceWhy": "A fixed number of indices and one temporary integer are used.",
      "note": "Unstable: moving the minimum past equal values can reverse their order (2a, 2b, 1 becomes 1, 2b, 2a). The practice reference skips self-swaps and uses a vector; the original driver uses a nonstandard VLA.",
      "editorialIndex": 0
    }
  ],
  "insertion-sort": [
    {
      "id": "source-insert",
      "name": "Insertion by adjacent swaps",
      "sourceName": "insert",
      "start": 4,
      "end": 18,
      "idea": "Extend a sorted prefix by moving its newest element left past strictly larger values.",
      "steps": [
        "For i from zero to n−1, start j at i.",
        "While j>0 and a[j−1]>a[j], swap adjacent values and decrement j.",
        "Stop at the first smaller or equal predecessor; the prefix through i is sorted."
      ],
      "time": "Θ(n+I); Θ(n) best; Θ(n²) average/worst",
      "space": "O(1) auxiliary",
      "timeWhy": "Each swap removes precisely one inversion (I). One outer step and at most one terminating comparison per element add Θ(n); random distinct input has Θ(n²) expected inversions.",
      "spaceWhy": "A fixed number of indices and temporary swap state are needed.",
      "note": "Stable because only strict inversions swap. The separate practice reference uses shifts instead of swaps (fewer assignments per moved value). The original driver uses a nonstandard VLA."
    }
  ],
  "sorting-merge": [
    {
      "id": "source-mergesort",
      "name": "Recursive merge with a fresh buffer",
      "sourceName": "mergeSort",
      "start": 49,
      "end": 58,
      "idea": "Split inclusive ranges, sort each half, then merge sorted halves into a newly allocated vector.",
      "steps": [
        "Return when low≥high; otherwise split at (low+high)/2 and recurse on both inclusive subranges.",
        "In merge, compare the current heads; take the left value on ties and append any leftovers.",
        "Copy the temporary vector back using a[i]=temp[i−low]."
      ],
      "time": "Θ(n log n) best/average/worst for n≥2",
      "space": "O(n) buffer + O(log n) stack",
      "timeWhy": "Every recursion level merges and copies Θ(n) elements; vector push_back is amortized constant time. There are Θ(log n) levels, regardless of existing order.",
      "spaceWhy": "Child calls finish before the parent allocates its temporary vector. Peak temporary capacity is O(n), not the cumulative O(n log n) element work. The balanced depth is O(log n).",
      "note": "Stable: ties choose the left half first. The source allocates a fresh vector per merge; the separate practice reference reuses one buffer. Midpoint addition can overflow for extreme indices outside the lesson bounds. The original driver uses a nonstandard VLA.",
      "helpers": [
        {
          "name": "merge",
          "start": 4,
          "end": 47
        }
      ]
    }
  ],
  "sorting-quick": [
    {
      "id": "source-quicksort",
      "name": "First-pivot two-way quicksort",
      "sourceName": "QuickSort",
      "start": 26,
      "end": 34,
      "idea": "Partition each inclusive range around its first value with opposing scans, then recurse on both sides.",
      "steps": [
        "Choose a[low] as pivot. Move i right while values are ≤ pivot and j left while values are > pivot, respecting range boundaries.",
        "Swap misplaced values while i<j. When scans meet or cross, exchange a[low] with a[j] and return j.",
        "Recursively sort [low,j−1] and [j+1,high]; the pivot position is final."
      ],
      "time": "Θ(n log n) balanced/expected random distinct; Θ(n²) worst",
      "space": "Θ(log n) balanced; Θ(n) worst stack",
      "timeWhy": "Each partition scans Θ(k) elements in its k-element range. Balanced splits give logarithmic levels; uniform random distinct inputs yield expected Θ(n log n). Sorted, reverse-sorted and all-equal inputs can leave k−1 elements on one side at every level.",
      "spaceWhy": "Partition itself uses constant state. The source makes two recursive calls without explicitly bounding stack depth; a skewed partition tree has Θ(n) depth before compiler optimizations.",
      "note": "Unstable. Equal values remain on the ≤ pivot side, so duplicates can cause quadratic work. The separate three-way practice reference groups equals and recurses on the smaller side: Θ(n) for all-equal input and O(log n) stack. The original driver uses a nonstandard VLA.",
      "helpers": [
        {
          "name": "Quick",
          "start": 4,
          "end": 24
        }
      ]
    }
  ],
  "sorting-recursive-bubble": [
    {
      "id": "source-bubble",
      "name": "Recursive bubble — unconditional flag",
      "sourceName": "bubble",
      "start": 4,
      "end": 19,
      "idea": "Fix the maximum of the unsorted prefix and recurse, even when the pass makes no swaps.",
      "steps": [
        "Return for n=1; initialize ISswap to zero.",
        "Compare all n−1 adjacent pairs and swap strict inversions, but set ISswap=1 on every iteration, not only on swaps.",
        "Return if the loop never set the flag; otherwise recurse on the prefix of length n−1."
      ],
      "time": "Θ(n²) best/average/worst for n≥2",
      "space": "Θ(n) stack for n≥1",
      "timeWhy": "Every nontrivial pass sets the flag, even for sorted input. The work is (n−1)+(n−2)+…+1 comparisons, giving Θ(n²) in all cases.",
      "spaceWhy": "The recursion descends to prefix length one regardless of order, keeping Θ(n) frames before compiler optimizations.",
      "note": "Stable and sorts correctly, but the flag placement prevents early exit. The corrected independent practice reference sets the flag only after a swap, allowing Θ(n) best-case time. The original driver uses a nonstandard VLA.",
      "relatedOnly": true
    }
  ],
  "sorting-recursive-insertion": [
    {
      "id": "source-insert",
      "name": "Recursive insertion by adjacent swaps",
      "sourceName": "insert",
      "start": 4,
      "end": 20,
      "idea": "Use one recursive call to extend the sorted prefix by a single position.",
      "steps": [
        "Start at i=0 and stop when i=n.",
        "Move a[i] left through the sorted prefix by swapping strictly inverted neighbors.",
        "Recurse with i+1 after that element reaches its insertion position."
      ],
      "time": "Θ(n+I); Θ(n) best; Θ(n²) average/worst",
      "space": "Θ(n) stack",
      "timeWhy": "One call per element plus one swap per inversion (I); sorted input has zero inversions, while random distinct or reversed input has Θ(n²) expected or worst-case inversions.",
      "spaceWhy": "One frame per element until the base case; constant local state per frame before compiler tail-call optimizations. No extra array.",
      "note": "Stable. The separate practice reference shifts larger elements rather than swapping neighbors and starts at index one. The original driver uses a nonstandard VLA."
    }
  ],
  "sorting-recursive-selection": [
    {
      "id": "source-selection",
      "name": "Recursive minimum selection",
      "sourceName": "selection",
      "start": 4,
      "end": 23,
      "idea": "Choose the next minimum and reduce the remaining suffix by one element per call.",
      "steps": [
        "Stop when i≥n−1.",
        "Scan the entire suffix beginning at i to find its minimum index.",
        "Exchange the minimum with a[i] even if already placed, then recurse at i+1."
      ],
      "time": "Θ(n²) best/average/worst",
      "space": "Θ(n) stack",
      "timeWhy": "The suffix lengths decrease by one, giving n(n−1)/2 comparisons and n−1 exchanges for n≥1 irrespective of input order.",
      "spaceWhy": "The recursion has n frames for nonempty input before compiler tail-call optimizations; each holds constant state.",
      "note": "Unstable due to nonadjacent exchanges. The practice reference skips self-swaps and uses vector storage instead of the nonstandard VLA in the original driver.",
      "editorialIndex": 0
    }
  ],
  "maths-count-digits": [
    {
      "id": "source-main",
      "name": "Original program — repeated division",
      "sourceName": "main",
      "start": 4,
      "end": 18,
      "time": "Θ(d) for nonzero n; Θ(1) for zero",
      "space": "Θ(1) auxiliary",
      "idea": "Repeatedly divide the signed integer by ten and count removed digits.",
      "steps": [
        "Start count at zero and read the signed integer.",
        "While n is nonzero, take its remainder, increment count, and divide n by ten.",
        "Print count after the remaining integer reaches zero."
      ],
      "timeWhy": "Every division removes a decimal digit from a nonzero integer; the loop never runs for zero.",
      "spaceWhy": "Only fixed-width input, count and remainder variables are allocated.",
      "note": "The original prints 0 for input 0, whereas zero has one decimal digit. Signed division truncates toward zero, so negative values, including INT_MIN, need no abs conversion. Use the independent Practice reference for the full contract.",
      "sourceKind": "program",
      "relatedOnly": true
    }
  ],
  "maths-reverse-number": [
    {
      "id": "source-main",
      "name": "Original program — checked signed reversal",
      "sourceName": "main",
      "start": 4,
      "end": 21,
      "time": "O(d) worst case",
      "space": "Θ(1) auxiliary",
      "idea": "Append signed decimal remainders to a 32-bit accumulator only when the next multiplication and addition fit.",
      "steps": [
        "Initialize rev to zero and take n % 10 from the remaining signed input.",
        "Divide n by ten and guard against crossing either signed 32-bit boundary before appending the digit.",
        "Append rev*10+digit, then print rev when no digits remain."
      ],
      "timeWhy": "Each completed iteration removes one decimal digit; an overflow guard can terminate earlier.",
      "spaceWhy": "The input, reversal and digit occupy a constant number of fixed-width integer variables.",
      "note": "The boundary digits 7 and −8 assume 32-bit signed integers. For overflow, this original returns from main without printing anything, not 0 as Arena requires. The reference instead accumulates in a wide integer.",
      "sourceKind": "program",
      "relatedOnly": true
    }
  ],
  "maths-palindrome": [
    {
      "id": "source-main",
      "name": "Original program — reverse and compare",
      "sourceName": "main",
      "start": 4,
      "end": 23,
      "time": "O(d) worst case",
      "space": "Θ(1) auxiliary",
      "idea": "Reverse the signed decimal representation with overflow guards and compare the result with the saved original.",
      "steps": [
        "Save the input before removing any digits.",
        "Build the signed reversal one digit at a time, checking both overflow boundaries.",
        "Compare the saved input with the reversal and print the original textual verdict."
      ],
      "timeWhy": "Each digit is processed at most once, although the overflow guard may exit sooner.",
      "spaceWhy": "The original value, working input, reversal and remainder use constant fixed-width storage.",
      "note": "The original accepts symmetric negative inputs such as −121 and prints lowercase text rather than YES/NO. Overflow can produce no output. The reference rejects negatives and uses a wider accumulator.",
      "sourceKind": "program",
      "relatedOnly": true
    }
  ],
  "maths-armstrong": [
    {
      "id": "source-isarmst",
      "name": "Original — rounded floating-point powers",
      "sourceName": "isArmst",
      "start": 3,
      "end": 17,
      "time": "O(d) fixed-width arithmetic",
      "space": "O(d) temporary digit string",
      "idea": "Count decimal digits via to_string and sum rounded floating-point powers of individual digits.",
      "steps": [
        "Convert the nonnegative integer to a decimal string and record its length d.",
        "Extract each digit using remainder and add round(pow(digit,d)) to sum.",
        "Divide away the digit and compare the final sum with the original number."
      ],
      "timeWhy": "String conversion and at most d loop iterations dominate under the fixed-width arithmetic model; each iteration calls library pow and round.",
      "spaceWhy": "The decimal conversion allocates a temporary string of length d; the running sum and other scalars occupy constant space.",
      "note": "Floating-point rounding does not make conversion to int safe: a 10-digit input such as 1999999999 has digit powers exceeding INT_MAX, so the conversion can be undefined. Zero happens to return true. The exact wide-integer reference avoids both issues.",
      "relatedOnly": true
    }
  ],
  "maths-divisors": [
    {
      "id": "source-div",
      "name": "Factor pairs — collect then sort in driver",
      "sourceName": "div",
      "start": 24,
      "end": 39,
      "time": "O(√n) function; O(√n + k log k) with driver sort",
      "space": "O(k) returned vector; O(log k) typical sort stack",
      "idea": "Enumerate small divisors and their paired large divisors without duplicating a square root.",
      "steps": [
        "Compute the integer bound floor(sqrt(n)) for a positive input.",
        "For every i up to that bound, append i and append n/i only if the factors differ.",
        "Return the collected vector; the original main sorts it before printing."
      ],
      "timeWhy": "There are floor(√n) divisibility probes. The driver separately sorts k=τ(n) returned factors; std::sort adds O(k log k) comparisons.",
      "spaceWhy": "The function stores all k divisors in its returned vector. Apart from this output the function has O(1) auxiliary space; the driver sort typically uses logarithmic stack.",
      "note": "The function alone returns discovery order, not sorted order. For n=36 it includes 6 only once. Unlike the independent two-pass Practice reference, the original stores and sorts factors."
    }
  ],
  "maths-gcd": [
    {
      "id": "source-euclidiean",
      "name": "Iterative Euclidean algorithm — modulo",
      "sourceName": "euclidiean",
      "start": 46,
      "end": 54,
      "time": "O(log(min(a,b)+1)+1) modulo operations",
      "space": "Θ(1) auxiliary",
      "idea": "Replace the larger positive value with its remainder modulo the smaller until one value is zero.",
      "steps": [
        "While both inputs are positive, identify the larger value.",
        "Replace the larger value with its remainder modulo the other.",
        "Return the nonzero remaining value, or zero if both are zero."
      ],
      "timeWhy": "Each modulo step preserves the gcd; at most two steps reduce the smaller-scale operand by at least half. Zero inputs take constant time.",
      "spaceWhy": "Only two mutable fixed-width operands are needed; the loop uses no recursion or allocated container.",
      "note": "This function handles nonnegative inputs including (0,0). The original full file does not compile because main calls undefined GCD instead of gcd; use the excerpt with suitable includes or the independent Practice reference.",
      "editorialIndex": 1
    },
    {
      "id": "source-gcd",
      "name": "Recursive Euclidean algorithm",
      "sourceName": "gcd",
      "start": 16,
      "end": 20,
      "time": "O(log(min(a,b)+1)+1) modulo operations",
      "space": "O(log(min(a,b)+1)+1) stack",
      "idea": "Recursively call gcd(b,a%b) until the second operand becomes zero.",
      "steps": [
        "Check whether b is zero; if so, return a.",
        "Compute a % b, then recurse with b and the remainder.",
        "Return the recursive result unchanged to the caller."
      ],
      "timeWhy": "The gcd invariant follows from divisibility of a and b being equivalent to divisibility of b and a%b; the remainder sequence has logarithmic worst-case length.",
      "spaceWhy": "Each recursive call stores constant-sized arguments and return state. Without assuming tail-call elimination, stack depth follows the number of modulo steps.",
      "note": "Correct for nonnegative inputs, including (0,0); the driver misspells the name as GCD, so its full file does not compile. The Practice reference is iterative and has constant auxiliary space."
    },
    {
      "id": "source-better",
      "name": "Descending divisor scan — positive inputs only",
      "sourceName": "better",
      "start": 22,
      "end": 34,
      "time": "O(min(a,b)) worst case for positive inputs",
      "space": "Θ(1) auxiliary",
      "idea": "Try candidate divisors from the smaller positive operand downward, returning the first common divisor.",
      "steps": [
        "Initialize the candidate to min(a,b) and gcd to one.",
        "Test both operands for divisibility and stop at the first match.",
        "Return the found divisor, or the initial value if no loop iteration occurs."
      ],
      "timeWhy": "The search makes at most min(a,b) tests and can stop much earlier if a large common divisor is found.",
      "spaceWhy": "Only the candidate, gcd and two scalar inputs are stored.",
      "note": "For positive operands the descending order guarantees maximality. With either operand zero, no iterations occur and it incorrectly returns 1 (except when the expected result is 1). The authored descending approach handles zero separately; the original driver also fails to compile.",
      "relatedOnly": true
    },
    {
      "id": "source-brutforce",
      "name": "Ascending divisor scan — positive inputs only",
      "sourceName": "brutforce",
      "start": 4,
      "end": 15,
      "time": "Θ(min(a,b)) for positive inputs",
      "space": "Θ(1) auxiliary",
      "idea": "Visit every possible common divisor from one upward and retain the largest discovered divisor.",
      "steps": [
        "Initialize gcd to one for positive operands.",
        "Scan each candidate through min(a,b) and test both remainders.",
        "Replace gcd on every match, then return the last match."
      ],
      "timeWhy": "Unlike the descending loop, this function checks every candidate even if a large gcd is found early.",
      "spaceWhy": "Only the current candidate and latest common divisor are kept alongside the two operands.",
      "note": "The initial value 1 is wrong for (0,0) and for (0,b) when b ≠ 1. It is correct for positive operands within Arena bounds; the full source driver still has undefined GCD.",
      "relatedOnly": true
    }
  ],
  "maths-prime": [
    {
      "id": "source-isprime",
      "name": "Square-root trial division",
      "sourceName": "isPrime",
      "start": 4,
      "end": 15,
      "time": "O(√n) worst case for n≥2",
      "space": "Θ(1) auxiliary",
      "idea": "Reject values below two and check possible divisors up to the square root.",
      "steps": [
        "Return false for n≤1 and true for n=2.",
        "For every i from two through sqrt(n), reject if n%i equals zero.",
        "Return true if no divisor is found."
      ],
      "timeWhy": "Any composite n has a factor at most √n. A prime needs all trial divisions; a composite may terminate after the first divisor.",
      "spaceWhy": "The function stores only n and a loop counter, with no collection or recursive calls.",
      "note": "The original repeatedly evaluates floating-point sqrt rather than the integer-safe i<=n/i used in the reference. Its main prints Prime or Not Prime instead of YES/NO.",
      "editorialIndex": 1
    }
  ],
  "maths-prime-factorization": [
    {
      "id": "source-primefac",
      "name": "Shrinking remainder — collect unique primes",
      "sourceName": "primeFac",
      "start": 17,
      "end": 42,
      "time": "O(√N) worst case (N = original input)",
      "space": "O(k) returned vector; O(1) auxiliary",
      "idea": "Find trial divisors against a shrinking remainder and remove every copy of each discovered prime.",
      "steps": [
        "Test i starting at two while i≤sqrt(remaining n).",
        "When i divides the remainder, append i once and divide out all its powers.",
        "Append a final remaining value greater than one and return the vector."
      ],
      "timeWhy": "The outer loop never exceeds √N trials and each successful division at least halves the remainder, so stripping factors adds at most O(log N) divisions.",
      "spaceWhy": "The returned vector contains k distinct prime factors; all other variables use constant auxiliary space.",
      "note": "For positive inputs the final nonunit remainder is prime. The function returns an empty vector for 1. The example driver hard-codes 84 and labels the output; the Practice reference reads input, streams factors, and prints NONE for 1."
    }
  ],
  "maths-sieve": [
    {
      "id": "source-countprimes",
      "name": "Sieve of Eratosthenes — mark multiples",
      "sourceName": "countPrimes",
      "start": 17,
      "end": 48,
      "time": "O(n log log n) for large n; Θ(1) for n≤2",
      "space": "O(n) bits for vector<bool>",
      "idea": "Mark composite indices below n, beginning at each prime’s square, then count the remaining candidates.",
      "steps": [
        "Return zero for n≤2; otherwise initialize n flags and clear indices zero and one.",
        "For each still-prime i with i*i<n, clear multiples from i*i through n−1.",
        "Scan indices two through n−1 and count flags still true."
      ],
      "timeWhy": "Flag initialization and the final scan are linear; composite marking over primes contributes O(n log log n) total visits.",
      "spaceWhy": "The packed vector<bool> stores n logical flags, O(n) bits, plus fixed-width indices and a count.",
      "note": "The upper endpoint n is strictly excluded. int multiplication i*i is safe within the stated Arena limit of 1,000,000; widen or guard it for much larger inputs. The driver hard-codes n=10 and prints a label rather than reading a case.",
      "editorialIndex": 1
    }
  ],
  "hashing-linear-frequency": [
    {
      "id": "source-hashh",
      "name": "Linear scan — one integer query",
      "sourceName": "hashh",
      "start": 7,
      "end": 14,
      "time": "Θ(n) per query; Θ(nq) across q positive queries",
      "space": "Θ(1) auxiliary (excluding input array)",
      "idea": "Count every array position equal to the requested integer, without precomputing a frequency structure.",
      "steps": [
        "Start a counter at zero for the requested key.",
        "Visit each of the n positions and increment only when its value matches.",
        "Return the counter, including zero if there is no match."
      ],
      "timeWhy": "The loop scans all n elements for each key; repeating the function q times performs nq equality checks regardless of matches.",
      "spaceWhy": "The array is passed as a pointer and is not copied; the function stores only the counter, loop index and scalar arguments.",
      "note": "The function handles arbitrary signed integer keys within the lesson bounds. The original driver uses a nonstandard C++ variable-length array (VLA) and hard-codes key 2 rather than reading multiple queries; the independent Arena reference accepts q explicit keys.",
      "editorialIndex": 0
    }
  ],
  "hashing-integer-table": [
    {
      "id": "source-main",
      "name": "Direct-address table — 13 integer counters",
      "sourceName": "main",
      "start": 4,
      "end": 37,
      "time": "Θ(n + q + 13)",
      "space": "Θ(13) auxiliary; Θ(n) input VLA",
      "idea": "Read a bounded array, build a frequency counter for each integer from 0 to 12, then answer queries by indexing.",
      "steps": [
        "Read n integers into the original local array.",
        "Zero-initialize 13 counters and increment hash[a[i]] once per input value.",
        "Read q query keys and print the stored counter at each key index."
      ],
      "timeWhy": "Reading and counting inputs takes two linear passes, initialization touches 13 counters, and each query performs constant-time indexing and output.",
      "spaceWhy": "The fixed table needs exactly 13 integer counters, independent of n and q; the original driver also stores n input integers in its VLA.",
      "note": "All values AND queries must be in [0,12]; other indices are out of bounds. This is direct addressing, not a collision-resolving hash table. The original uses a nonstandard C++ variable-length array (VLA); the standard Practice reference uses vector and array.",
      "sourceKind": "program",
      "editorialIndex": 0
    }
  ],
  "hashing-character-scan": [
    {
      "id": "source-hashh",
      "name": "Linear scan — string passed by value",
      "sourceName": "hashh",
      "start": 7,
      "end": 14,
      "time": "Θ(n + 1) per query; Θ(q(n + 1)) across q queries",
      "space": "O(n + 1) input copy per call",
      "idea": "Take a copy of the input string and scan every character for a case-sensitive match.",
      "steps": [
        "Receive the queried character and copy the source string parameter.",
        "Initialize the frequency counter and compare each character to the query.",
        "Return the number of matching characters, or zero for an empty line or absent key."
      ],
      "timeWhy": "For a normal call with an lvalue string, the value-parameter copy and the n character comparisons both take linear time; even an empty line has constant call overhead.",
      "spaceWhy": "The by-value string parameter can allocate storage for n characters (small-string optimization is implementation-dependent); the loop itself uses constant scalar space.",
      "note": "The original driver reads one non-whitespace character after getline, not q queries. The count is case-sensitive and compares bytes, not Unicode code points. The authored and Practice approach scans the existing string without a copy, so its auxiliary space differs.",
      "relatedOnly": true
    }
  ],
  "hashing-character-table": [
    {
      "id": "source-main",
      "name": "Direct-address byte table — 256 counters",
      "sourceName": "main",
      "start": 4,
      "end": 34,
      "time": "Θ(n + q + 256)",
      "space": "Θ(256) auxiliary (excluding input string)",
      "idea": "Count characters using their byte values as direct indices, then answer each query without rescanning the line.",
      "steps": [
        "Read the entire first line, including embedded spaces, using getline.",
        "Zero-initialize 256 counters and increment hash[a[i]] for each character.",
        "Read q non-whitespace query characters and print their counters directly."
      ],
      "timeWhy": "Initialization touches 256 counters, the text is scanned once, and each query performs one array lookup and output.",
      "spaceWhy": "The table has a fixed 256 int entries plus constant scalar state; the input string holds n bytes separately.",
      "note": "There is no case folding: A and a use different indices. Printable ASCII is safe under the lesson contract. Outside ASCII, signed char values can be negative and cause out-of-bounds indexing; the Practice reference casts to unsigned char. This counts bytes rather than Unicode code points.",
      "sourceKind": "program",
      "editorialIndex": 0
    }
  ],
  "hashing-map-frequency": [
    {
      "id": "source-main",
      "name": "Original hash map — insertion on unknown queries",
      "sourceName": "main",
      "start": 4,
      "end": 38,
      "time": "Expected amortized O(n + q); worst O((n + q)·v)",
      "space": "O(v) map entries plus Θ(n) input VLA",
      "idea": "Build an unordered frequency map, print its initial entries, and use operator[] to answer each query.",
      "steps": [
        "Read the array and increment mp[value] for each input position.",
        "Visit all u existing map entries and print key-to-count diagnostics in unspecified order.",
        "Read each query and print mp[key], which default-inserts a zero count when the key is absent."
      ],
      "timeWhy": "With ordinary hashing, inserts and lookups are expected amortized constant time, plus a linear u-entry diagnostic pass. In a collision-heavy worst case, each operation can scan up to v distinct stored keys, where v includes queried misses.",
      "spaceWhy": "The map may grow to v = distinct keys in both data and queries, including absent keys inserted with value zero. Unlike find-based lookup, repeated distinct misses grow memory; the original VLA separately stores n inputs.",
      "note": "The original comment claiming sorted output is incorrect: unordered_map iteration order is unspecified. Extra key->count lines violate the Arena output contract. Missing queries mutate the map via operator[]; the independent reference uses find and retains only distinct input keys. Original driver uses a nonstandard C++ VLA.",
      "sourceKind": "program",
      "relatedOnly": true
    }
  ],
  "hashing-frequency-extrema": [
    {
      "id": "source-main",
      "name": "Ordered map — strict extrema updates",
      "sourceName": "main",
      "start": 4,
      "end": 51,
      "time": "O(n log(u + 1) + u)",
      "space": "O(u) map entries plus Θ(n) input VLA",
      "idea": "Count occurrences in sorted key order, then scan for maximum and minimum frequencies, retaining the first key on equal counts.",
      "steps": [
        "Read n values and count each with a std::map keyed by integer value.",
        "Print the u map entries, then initialize extreme frequencies and scan keys in ascending order.",
        "Update the highest key only for a larger frequency and the lowest only for a smaller one; finally print their labeled results."
      ],
      "timeWhy": "Each map increment costs logarithmic time in the current number of distinct keys (at most u), and the diagnostic and selection passes each visit u entries.",
      "spaceWhy": "The ordered map stores u distinct key/count entries; the loop uses constant additional variables, while the original VLA stores n input integers.",
      "note": "For a nonempty array, strict comparisons on ascending map keys choose the smallest integer for BOTH ties. The sentinel −1 is not inherently invalid as an input key: both extrema are assigned during the nonempty scan. Empty input is excluded. Debug lines and labeled extrema do not match the Arena contract; use the independent reference. Original VLA is nonstandard C++.",
      "sourceKind": "program",
      "relatedOnly": true
    }
  ],
  "stl-deque": [
    {
      "id": "source-main",
      "name": "Fixed demo — deque at both ends",
      "sourceName": "main",
      "start": 4,
      "end": 26,
      "time": "Θ(1) fixed demo; O(n) traversal if generalized",
      "space": "Θ(1) fixed demo; O(n) deque storage if generalized",
      "idea": "Demonstrate inserting at both ends of a deque and inspecting its endpoints.",
      "steps": [
        "Append 7 then 4 to the initially empty deque.",
        "Prepend 2 and then 5, yielding 5 2 7 4.",
        "Print the deque, its front and back, and the deque again."
      ],
      "timeWhy": "The four insertions at the ends and two endpoint reads take constant time each. Printing traverses the four elements twice; for n stored elements traversal costs O(n).",
      "spaceWhy": "The example stores four integers in a deque. Generalized storage scales with the number of held elements; the loop uses constant auxiliary state.",
      "note": "This is a fixed demonstration, not the Arena input/output contract. Deque supports random access and efficient single-element end insertion/removal; middle insertion is not constant. References and iterators have different invalidation rules.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-iterator-begin": [
    {
      "id": "source-main",
      "name": "Fixed demo — vector iterator from begin",
      "sourceName": "main",
      "start": 4,
      "end": 17,
      "time": "Θ(1) iterator operations; Θ(1) fixed demo",
      "space": "Θ(1) fixed demo; O(1) iterator state",
      "idea": "Move a random-access vector iterator forward and dereference valid positions.",
      "steps": [
        "Create the vector containing 10, 20, 30 and 40.",
        "Initialize the iterator at begin, increment once, and print 20.",
        "Advance two more elements and dereference to print 40."
      ],
      "timeWhy": "The vector has four fixed entries. Random-access iterator increment, += with a valid offset, and dereference are constant-time operations.",
      "spaceWhy": "The fixed vector and one iterator occupy bounded storage. For a variable input vector, storage is O(n), with O(1) iterator state.",
      "note": "Iterator arithmetic counts elements, not raw bytes. The past-the-end iterator is not dereferenceable; arithmetic outside the valid range is undefined. The Practice reference reads n and a valid offset k.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-iterator-end": [
    {
      "id": "source-main",
      "name": "Fixed demo — vector iterator from end",
      "sourceName": "main",
      "start": 4,
      "end": 16,
      "time": "Θ(1) iterator operations; Θ(1) fixed demo",
      "space": "Θ(1) fixed demo; O(1) iterator state",
      "idea": "Start past the final vector element and move backward before dereferencing.",
      "steps": [
        "Create the fixed vector containing four integers.",
        "Initialize the iterator to end and decrement to the last element, 40.",
        "Subtract two positions and dereference the second element, 20."
      ],
      "timeWhy": "Each vector iterator decrement, random-access offset subtraction, and valid dereference is constant time; no traversal is performed.",
      "spaceWhy": "The demonstration holds four integers and one iterator. General variable-length vector storage would be O(n) while iterator state stays O(1).",
      "note": "end() is a sentinel, not a valid element or necessarily a literal raw memory address. Decrementing an empty vector end is invalid, and valid offsets must stay within bounds. The Arena requires nonempty input.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-iterator-loop": [
    {
      "id": "source-main",
      "name": "Fixed demo — explicit and range-based traversal",
      "sourceName": "main",
      "start": 5,
      "end": 23,
      "time": "Θ(1) fixed demo; Θ(n) for n elements",
      "space": "Θ(1) fixed demo; O(n) vector storage if generalized",
      "idea": "Traverse the same vector twice, first using an explicit iterator and then a range-based for loop.",
      "steps": [
        "Initialize the five-element vector in increasing order.",
        "Move from begin to end and print each dereferenced iterator.",
        "Print a newline, then iterate by value and print the same sequence."
      ],
      "timeWhy": "Both loops visit each item once, so a variable vector of length n needs 2n visits plus output. The source uses only five fixed elements.",
      "spaceWhy": "The vector stores its elements while either loop keeps one iterator or scalar copy. General auxiliary loop space is constant, excluding the vector.",
      "note": "Range-based auto it here is a copied int, not a vector iterator. Both loops preserve the vector and the original demonstrates fixed values; the independent reference reads actual input.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-lists": [
    {
      "id": "source-main",
      "name": "Fixed demo — doubly-linked list end insertion",
      "sourceName": "main",
      "start": 4,
      "end": 18,
      "time": "Θ(1) fixed demo; O(n) traversal if generalized",
      "space": "Θ(1) fixed demo; O(n) list node storage if generalized",
      "idea": "Create a linked list by inserting at its back and front.",
      "steps": [
        "Construct an empty list of integer nodes.",
        "Append 2 and 4, then prepend 5 to create the logical order 5 2 4.",
        "Traverse the nodes in their current order and print their values."
      ],
      "timeWhy": "Single-element insertion at either end is constant time; traversal visits each node once. The original always inserts three elements.",
      "spaceWhy": "The container stores three nodes, each with value and linkage; generalized storage is O(n), with constant traversal state.",
      "note": "std::list iterators are bidirectional, not random-access; moving k steps costs O(k). Insertion does not invalidate other element iterators; erasure invalidates erased elements. The original comments do not make all list and vector operation costs identical.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-lower-bound": [
    {
      "id": "source-main",
      "name": "Fixed demo — ordered set bounds",
      "sourceName": "main",
      "start": 14,
      "end": 32,
      "time": "Θ(1) fixed demo; O(log(u+1)) per member lookup",
      "space": "Θ(1) fixed demo; O(u) set storage if generalized",
      "idea": "Use two ordered-set member searches and handle a missing bound using the end iterator.",
      "steps": [
        "Initialize a set holding the five distinct integers 1 through 5.",
        "Find lower_bound(3), the first element not less than 3.",
        "Find upper_bound(1), the first element greater than 1, and guard both dereferences."
      ],
      "timeWhy": "For u distinct entries, the ordered-set member bound searches take logarithmic time. Constructing the fixed initializer and performing two queries remains constant-sized.",
      "spaceWhy": "The set holds five nodes and two iterators. A generalized set with u keys requires O(u) node storage and constant lookup state.",
      "note": "The comment reversing the lower_bound inequality is wrong: lower_bound(x) returns the first key >= x, upper_bound(x) the first > x, not an index. end() indicates no bound. The fixed demo uses different query values; Arena asks both bounds for one query.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-map": [
    {
      "id": "source-main",
      "name": "Fixed demo — ordered maps and pair keys",
      "sourceName": "main",
      "start": 4,
      "end": 35,
      "time": "Θ(1) fixed demo; O(log(u+1)) insertion/lookup, O(u) traversal",
      "space": "Θ(1) fixed demo; O(u) map nodes if generalized",
      "idea": "Demonstrate ordered key/value insertion, missing-key subscripting, lookup and lexicographic pair keys.",
      "steps": [
        "Insert integer-key entries 1, 5 and 2, and construct a separate pair-key map.",
        "Read mapp[1] and mapp[6]; operator[] inserts key 6 with a zero value.",
        "Find existing key 5 and iterate both maps in key order."
      ],
      "timeWhy": "Ordered map insertion, operator[] and find take logarithmic time in the distinct key count. Iteration is linear; all original operations use fixed-size maps.",
      "spaceWhy": "The two maps own four integer-key entries and one pair-key entry after subscripting. Generalized storage is linear in the total distinct entries.",
      "note": "std::map iteration is ordered by keys, not mapped values. operator[] inserts absent keys; find does not. Dereferencing find requires an end check unless presence is guaranteed, as key 5 is here. The Practice reference counts inputs and safely avoids adding missing query keys.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-maxelement": [
    {
      "id": "source-main",
      "name": "Fixed demo — standard maximum element",
      "sourceName": "main",
      "start": 4,
      "end": 10,
      "time": "Θ(1) fixed demo; Θ(n) comparisons for n>1",
      "space": "Θ(1) fixed demo; O(1) scan auxiliary",
      "idea": "Use max_element over a half-open raw-array range and dereference the returned maximum iterator.",
      "steps": [
        "Initialize the six-element array with a known maximum of 20.",
        "Call max_element(a,a+6) on the half-open range, comparing candidates.",
        "Dereference the selected iterator and print its value."
      ],
      "timeWhy": "For a nonempty n-element range max_element makes exactly n−1 comparisons; the source has six entries and five comparisons.",
      "spaceWhy": "The raw array has six fixed integers; the scan needs only constant auxiliary iterator/value state and returns an iterator.",
      "note": "When several values tie, max_element returns the first maximal element. The empty range returns the end iterator, which must not be dereferenced. The Arena requires at least one input value.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-multisets": [
    {
      "id": "source-main",
      "name": "Fixed demo — duplicate keys and three erase forms",
      "sourceName": "main",
      "start": 4,
      "end": 63,
      "time": "Θ(1) fixed demo; O(log(u+1)+k) key erase; O(log(u+1)+r) range erase",
      "space": "Θ(1) fixed demo; O(u) multiset entries if generalized",
      "idea": "Show that duplicate values coexist and distinguish removing every occurrence, one iterator, and a half-open range.",
      "steps": [
        "Insert three copies of 1 and remove all of them by key.",
        "Reinsert three copies; find one iterator, guard it, and erase that single occurrence.",
        "Advance a valid iterator two positions using std::next and erase the remaining half-open range."
      ],
      "timeWhy": "Here all containers stay tiny. For u stored elements, insertion/find cost O(log(u+1)), erase(iterator) amortized O(1), erase(key) O(log(u+1)+k) for k matches, and erase range O(log(u+1)+r); iterator advance costs O(r).",
      "spaceWhy": "A multiset stores every occurrence in its own node, unlike a set; general storage is linear in the total number of entries, not the count of distinct values.",
      "note": "std::next(first,2) is safe here because exactly two elements remain; moving beyond end is invalid. Erase(end()) is invalid, although end is allowed as a range endpoint. The example uses diagnostics and fixed values; the reference uses erase-one then erase-all for input queries.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-pairs": [
    {
      "id": "source-main",
      "name": "Fixed demo — pairs and nested pairs",
      "sourceName": "main",
      "start": 4,
      "end": 23,
      "time": "Θ(1) fixed demo; Θ(1) member access",
      "space": "Θ(1) fixed demo; O(n) for n pairs if generalized",
      "idea": "Show access to the first and second members of several pair types and a pair stored inside another pair.",
      "steps": [
        "Create pair<int,int> containing 2 and 3 and print each member.",
        "Create a nested pair and a mixed char/int pair and access their members.",
        "Use a valid array index to access the second member of the middle pair."
      ],
      "timeWhy": "Pair construction/copy for these fixed-size scalar members and direct member access take constant time; no search is needed.",
      "spaceWhy": "The example has a constant number of scalar pairs and an array of three pairs. A collection of n such pairs uses O(n) storage.",
      "note": "std::pair holds two separately typed members; nested pairs use a second member that is itself a pair. Raw-array indexing needs a valid index. Original output demonstrates member access but does not implement the Arena sum-of-selected-pair task.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-permutation": [
    {
      "id": "source-main",
      "name": "Fixed demo — next_permutation",
      "sourceName": "main",
      "start": 4,
      "end": 12,
      "time": "Θ(1) fixed demo; O(L log L + P·L) generalized",
      "space": "Θ(1) fixed demo; O(L) string, sort workspace implementation-dependent",
      "idea": "Sort the fixed string then enumerate all permutations in ascending lexicographic order.",
      "steps": [
        "Initialize the string 123 and sort its digits in ascending order.",
        "Print the current order as the first permutation.",
        "Call next_permutation repeatedly, printing each successful next arrangement until false."
      ],
      "timeWhy": "Sorting costs O(L log L) comparisons for length L. A next_permutation call and printing cost O(L), repeated P times for the distinct arrangements; here L=3 and P=6.",
      "spaceWhy": "The algorithm stores a single mutable string, not all permutations. next_permutation rearranges in place with constant auxiliary state; std::sort workspace depends on implementation.",
      "note": "Starting sorted ensures the entire lexicographic sequence; repeated symbols produce distinct permutations once. When next_permutation returns false it resets to the first order. The fixed numeric example is not the lowercase string Arena input.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-popcount": [
    {
      "id": "source-main",
      "name": "Fixed demo — GCC population count builtin",
      "sourceName": "main",
      "start": 4,
      "end": 13,
      "time": "Θ(1) fixed demo; O(n) for n fixed-width integers",
      "space": "Θ(1) fixed demo; O(1) count state per value",
      "idea": "Count the number of set bits in each of six positive, fixed-width integers.",
      "steps": [
        "Initialize the six-element integer array.",
        "Pass each value to __builtin_popcount and count its one bits.",
        "Print each count on its own line in the original array order."
      ],
      "timeWhy": "For a fixed integer width, the compiler builtin takes bounded time per value; six calls are constant work. For n fixed-width integers the loop is linear.",
      "spaceWhy": "The fixed array and loop counter have bounded storage. Each popcount is a scalar operation with no input-sized auxiliary buffer.",
      "note": "__builtin_popcount is a compiler-specific GCC/Clang extension operating on unsigned int after conversion, not a set or a portable C++ standard facility. The Arena uses C++20 std::popcount on unsigned inputs and reads arbitrary values in bounds.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-priorityqueue": [
    {
      "id": "source-main",
      "name": "Fixed demo — min and max priority queues",
      "sourceName": "main",
      "start": 4,
      "end": 33,
      "time": "Θ(1) fixed demo; amortized O(log(n+1)) push, O(log(n+1)) pop; O(1) top",
      "space": "Θ(1) fixed demo; O(n) heap storage if generalized",
      "idea": "Build a max heap and a min heap, then inspect and remove each extreme.",
      "steps": [
        "Push 5, 2 and 8 and emplace 10 into the default max priority queue.",
        "Print its top, pop it, and print the new maximum.",
        "Build a second queue with greater<int> and repeat for the two smallest values."
      ],
      "timeWhy": "Push/emplace use logarithmic heap comparisons plus amortized vector insertion; a reallocation can cost linear time. Pop takes logarithmic comparisons and top is constant; four items per heap are fixed.",
      "spaceWhy": "Each queue uses a separate underlying vector holding its entries. With n values pushed to both heaps, the two vectors together use O(n) storage.",
      "note": "Heap internal array order is not fully sorted; only top is guaranteed to be extreme. top and pop require nonempty heaps; the lesson requires at least two values for the two results. Duplicate entries count separately.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-queue": [
    {
      "id": "source-main",
      "name": "Fixed demo — FIFO endpoints and mutation",
      "sourceName": "main",
      "start": 4,
      "end": 21,
      "time": "Θ(1) fixed demo; Θ(1) default-deque endpoint operations",
      "space": "Θ(1) fixed demo; O(n) queue storage if generalized",
      "idea": "Demonstrate FIFO insertion/removal and update the value at the back before popping the front.",
      "steps": [
        "Push 1 and 2 then emplace 4 into the queue.",
        "Increase the back value by 5 and print the original front, 1.",
        "Pop the front and print the new front 2 and new back 9."
      ],
      "timeWhy": "With the default deque backing container, push/emplace, pop, front and back each take constant time for this fixed sequence.",
      "spaceWhy": "The queue holds at most three integer values in the source. A general queue containing n entries needs O(n) storage and constant scalar state.",
      "note": "q.back() returns a reference so the addition changes the stored value rather than its position. Queue pop removes the front and returns no value. Empty queue endpoint access or pop is invalid; the Arena uses n>=2.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-sets": [
    {
      "id": "source-main",
      "name": "Original demonstration — ordered set (unbuildable)",
      "sourceName": "main",
      "start": 4,
      "end": 30,
      "time": "Not runnable as written; O(log(u+1)) key operations when corrected",
      "space": "Not runnable as written; O(u) set storage for u keys",
      "idea": "Inspect the intended unique ordered-set operations and the original compile-time error rather than treating it as an executable solution.",
      "steps": [
        "Insert keys, including a duplicate 2 which an ordered set ignores.",
        "Attempt find/count and the key-erasure example.",
        "Inspect the intended iterator and half-open range erase examples, but note the repeated iterator declarations."
      ],
      "timeWhy": "The unchanged main redeclares auto it in the same scope and does not compile. For a corrected example, insertion/find/count and erase(key) are logarithmic for set; erase(iterator) is amortized constant and range erase costs O(log(u+1)+r).",
      "spaceWhy": "The intended container has a constant number of nodes; scaling to u distinct keys requires O(u) node storage. The source has no successful execution because of redeclarations.",
      "note": "Original compilation fails because auto it is redeclared in one scope. Later comments also misstate removal results: erase(2) leaves 1,3,4, then erasing 4 leaves 1,3. Finding erased keys yields end; never erase a non-dereferenceable iterator. The independent reference is runnable and handles empty output.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-sort": [
    {
      "id": "source-main",
      "name": "Fixed demo — ascending and descending sort",
      "sourceName": "main",
      "start": 4,
      "end": 24,
      "time": "Θ(1) fixed demo; O(n log(n+1)) comparisons generalized",
      "space": "Θ(1) fixed demo; generalized sort workspace implementation-dependent",
      "idea": "Use std::sort twice on the same raw array, first with the default comparator and then with descending greater<int>.",
      "steps": [
        "Initialize the fixed unsorted six-element array.",
        "Sort its half-open range in ascending order and print every element.",
        "Sort the same range using greater<int> and print it again."
      ],
      "timeWhy": "The standard requires O(n log n) comparisons for std::sort, plus linear output on each pass. Two sorts and two traversals of six integers are fixed-sized operations.",
      "spaceWhy": "The original array has six integers. General input storage is O(n); std::sort auxiliary space is implementation-dependent, typically logarithmic stack with an introsort implementation.",
      "note": "std::sort is not stable, and both calls mutate the original array. End is exclusive. The reference reads values from input; the fixed original merely demonstrates sorting directions.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-sort-2": [
    {
      "id": "source-comp",
      "name": "Comparator — second ascending, first descending",
      "sourceName": "comp",
      "start": 6,
      "end": 15,
      "time": "Θ(1) per comparison; O(n log(n+1)) sort comparisons",
      "space": "Θ(1) per comparison; sort workspace implementation-dependent",
      "idea": "Compare the second component first, and resolve equal second components by giving precedence to the larger first component.",
      "steps": [
        "Return true if the first pair has a smaller second component.",
        "Return false if its second component is larger.",
        "For equal second components, return whether its first component is strictly larger."
      ],
      "timeWhy": "The comparator performs at most three scalar comparisons and copies two fixed-size pairs; std::sort invokes it O(n log n) times for variable n.",
      "spaceWhy": "Each call copies two fixed-size integer pairs, using constant space. The caller owns the input range; std::sort auxiliary storage is implementation-specific.",
      "note": "A comparator returns whether the left item precedes the right, not whether the sorter must swap. Identical pairs compare false in both directions, giving strict weak ordering. The original driver sorts only three hard-coded pairs; the Arena reference accepts arbitrary input and uses const references.",
      "editorialIndex": 0
    }
  ],
  "stl-stack": [
    {
      "id": "source-main",
      "name": "Fixed demo — copy, drain and swap a stack",
      "sourceName": "main",
      "start": 4,
      "end": 28,
      "time": "Θ(1) fixed demo; Θ(n) copy and drain if generalized",
      "space": "Θ(1) fixed demo; O(n) additional stack copy if generalized",
      "idea": "Preserve an original LIFO stack while printing a copied stack, then swap the two containers.",
      "steps": [
        "Push 1, 2, 3, 3 and 5 into the original stack.",
        "Copy the stack, then repeatedly print the temporary top and pop until empty.",
        "Inspect the original top, swap it with the empty temporary, then print the resulting sizes and empty state."
      ],
      "timeWhy": "Default deque-backed push/pop/top are constant-time operations. Copying n entries and draining the copy each take Θ(n); default-container swap is constant time with compatible allocators.",
      "spaceWhy": "The original and temporary coexist with up to two sets of the same n entries. The fixed demo needs bounded storage; a generalized preservation copy adds Θ(n) space.",
      "note": "The original prints top-to-bottom without initially consuming s, then swaps s with the empty copy, leaving s empty and temp holding the original elements. The Arena consumes one stack directly and does not require the copy or diagnostic output.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-unorderset": [
    {
      "id": "source-main",
      "name": "Declaration-only demo — unordered_set",
      "sourceName": "main",
      "start": 4,
      "end": 10,
      "time": "Θ(1) fixed empty declaration; no operations run",
      "space": "Θ(1) empty container; no input keys stored",
      "idea": "Declare an empty hash-set container without performing any insertions or queries.",
      "steps": [
        "Enter the fixed main function without reading input.",
        "Construct an empty unordered_set<int> named st.",
        "Return without demonstrating membership, insertion, iteration or bounds."
      ],
      "timeWhy": "Only construction and destruction of an empty container occur. Membership complexity is not measured or implemented by this file; generalized expected constant-time hash-set lookup is a library property.",
      "spaceWhy": "The original contains no stored keys, only empty-container state. A real unordered_set with u keys needs O(u) entries plus bucket storage.",
      "note": "This declaration is not a solver. Unordered_set has no lower_bound or upper_bound, and iteration order is unspecified. Unlike an ordered set, expected hash lookup is constant time but worst case linear in stored keys. The independent reference supplies the actual membership algorithm.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-vector": [
    {
      "id": "source-main",
      "name": "Fixed demo — vector construction and access",
      "sourceName": "main",
      "start": 4,
      "end": 28,
      "time": "Θ(1) fixed demo; amortized O(1) append, O(n) copy",
      "space": "Θ(1) fixed demo; O(n) vector storage, O(n) for a copy",
      "idea": "Append scalar and pair values, initialize repeated values, copy a vector, and inspect valid positions.",
      "steps": [
        "Append 1 and 2 to a vector using push_back and emplace_back.",
        "Create a pair vector, a vector of five copies of 100, and copy the latter into v2.",
        "Read indexed values and endpoints; both repeated-value vectors keep their own elements."
      ],
      "timeWhy": "End insertion is amortized constant but an individual growth reallocation costs linear time. Copying or repeated-value construction costs linear in the number of elements; all source sizes are fixed.",
      "spaceWhy": "The demo owns four bounded vectors of scalars or pairs. A generalized vector and its independent copy each own O(n) storage.",
      "note": "emplace_back is not inherently faster for int; it constructs in place and may be helpful for complex types. Growth can invalidate iterators/references on reallocation; front/back and operator[] require valid elements. Some pair-value comments do not match the actual literals.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-vector-insert": [
    {
      "id": "source-main",
      "name": "Fixed demo — insertion, range copy, swap and clear",
      "sourceName": "main",
      "start": 4,
      "end": 31,
      "time": "Θ(1) fixed demo; O(n+k) insertion worst case, O(n) clear",
      "space": "Θ(1) fixed demo; O(n+k) vector storage if generalized",
      "idea": "Insert single and repeated values at positions and a range copied from a separate vector, then inspect container operations.",
      "steps": [
        "Start with two copies of 100 and insert 300 at the front, then two copies of 10 at index one.",
        "Insert the two 50s from another vector at the beginning and print size and all entries.",
        "Pop the last element, swap the vectors, print their sizes, clear the first vector and print its empty flag."
      ],
      "timeWhy": "Inserting k values shifts the suffix and may reallocate and move all n existing values, so worst case O(n+k). Traversal and clear are linear in size; pop_back and compatible-allocator swap are constant.",
      "spaceWhy": "Vectors store their own elements, with capacity possibly exceeding size. Insertion can temporarily allocate replacement storage; final storage for n+k values is linear plus any separate source vector.",
      "note": "Insert accepts a valid position including end, but reallocation invalidates all old iterators; without reallocation iterators at or after insertion are invalidated. The source range is from a separate vector. clear destroys elements without guaranteeing capacity release; the fixed diagnostics are not the Arena contract.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "stl-vector-erase": [
    {
      "id": "source-main",
      "name": "Fixed demo — single and range erasure",
      "sourceName": "main",
      "start": 4,
      "end": 24,
      "time": "Θ(1) fixed demo; O(n) worst-case erase and traversal",
      "space": "Θ(1) fixed demo; O(n) input vector, O(1) shifting auxiliary",
      "idea": "Demonstrate erasing one vector element and erasing a half-open range in another vector.",
      "steps": [
        "Create {1,2,3,4} and erase the element at position one.",
        "Print the remaining sequence 1,3,4.",
        "Create {1,2,3,4,5,6}, erase indices [1,4), then print 1,5,6."
      ],
      "timeWhy": "Erasing destroys the selected elements and shifts the suffix by assignment; cost is linear in erased count plus following elements for a nonempty range. Each traversal also costs linear time in its remaining size.",
      "spaceWhy": "The vectors own fixed-size input data in the demo. Erasing int elements shifts in place without a separate vector; capacity is not necessarily reduced.",
      "note": "Range erase excludes its upper endpoint; equal valid iterators denote an empty range and erase nothing. Iterators/references at or after a nonempty erase point are invalidated. Erase(end()) is invalid for the single-element overload. Arena handles general ranges and empty output.",
      "sourceKind": "demo",
      "relatedOnly": true
    }
  ],
  "cpp-basics-01": [
    {
      "id": "source-main",
      "name": "Original program — token input and greeting",
      "sourceName": "main",
      "start": 7,
      "end": 21,
      "sourceKind": "program",
      "time": "O(L) for name length L",
      "space": "O(L) name storage",
      "idea": "Read a single name token and an integer, then stream a greeting plus extra diagnostics.",
      "steps": [
        "Declare name as string and age as int.",
        "Extract both using cin, which treats newlines as whitespace.",
        "Print Hello, a newline, and the age sentence, then print the follow-up question."
      ],
      "timeWhy": "Reading and printing the name each visits L characters; the bounded age has constant-size representation.",
      "spaceWhy": "The string owns L characters; the other variables require constant storage.",
      "note": "The original breaks the greeting after Hello and appends how are you??. It therefore does not match the exact one-line Practice format. The input is standard input, not a file opened by the program.",
      "relatedOnly": true
    }
  ],
  "cpp-basics-02": [
    {
      "id": "source-main",
      "name": "Original program — typed input and fixed precision",
      "sourceName": "main",
      "start": 5,
      "end": 22,
      "sourceKind": "program",
      "time": "O(1) for bounded numeric input",
      "space": "O(1)",
      "idea": "Extract five types and apply fixed decimal formatting to the two floating-point values.",
      "steps": [
        "Read a as int, b as long, c as char, d as float and e as double.",
        "Write the int, long and char on separate lines.",
        "Apply fixed and setprecision(3) for d, then setprecision(9) for e."
      ],
      "timeWhy": "There are five fixed-size numeric or character inputs and five bounded outputs.",
      "spaceWhy": "Five scalar values and the stream formatting state take constant space.",
      "note": "long is platform-dependent: often 64-bit on Linux but 32-bit on Windows. A signed 64-bit input may set failbit on Windows. Practice uses long long for the promised int64 range. fixed precision counts digits after the decimal point.",
      "relatedOnly": true
    }
  ],
  "cpp-basics-03": [
    {
      "id": "source-main",
      "name": "Original program — getline and token extraction",
      "sourceName": "main",
      "start": 4,
      "end": 18,
      "sourceKind": "program",
      "time": "O(L) for total text length L",
      "space": "O(L) string storage",
      "idea": "Contrast reading a complete line with reading individual whitespace-delimited words.",
      "steps": [
        "Use getline(cin,in) before any formatted extraction to read the first line.",
        "Print in immediately and read the next two words into s and a.",
        "Print s after case 1: and both words after case 2:."
      ],
      "timeWhy": "Every input and printed text character is processed a bounded number of times.",
      "spaceWhy": "Three strings retain the original sentence and the two extracted words.",
      "note": "The source adds case 1: and case 2: labels that Practice does not request. Extraction stops at whitespace, not at a backspace; getline retains internal spaces.",
      "relatedOnly": true
    }
  ],
  "cpp-basics-04": [
    {
      "id": "source-main",
      "name": "Original program — nested maximum comparisons",
      "sourceName": "main",
      "start": 4,
      "end": 24,
      "sourceKind": "program",
      "time": "O(1)",
      "space": "O(1)",
      "idea": "Use a decision tree: first choose the larger of a and b, then compare it against c.",
      "steps": [
        "Extract three integers into a, b and c.",
        "If a>b, compare a against c and print the larger.",
        "Otherwise compare b against c; strict comparisons safely handle equal maxima."
      ],
      "timeWhy": "The nested branches perform exactly two comparisons after reading three bounded integers.",
      "spaceWhy": "Only three input integers and no growing data structures are used.",
      "note": "The selected value is the maximum even when values tie, but the source prints the largest number : label. Practice expects just the integer; its running-maximum reference is a different implementation.",
      "relatedOnly": true
    }
  ],
  "cpp-basics-05": [
    {
      "id": "source-main",
      "name": "Direct indexed I/O — fixed arrays",
      "sourceName": "main",
      "start": 4,
      "end": 24,
      "sourceKind": "program",
      "time": "O(1) fixed 5 and 2×3 sizes",
      "space": "O(1) fixed arrays",
      "idea": "Read one fixed array and one fixed matrix; mutate and inspect their zero-based positions.",
      "steps": [
        "Extract five scalars into arr[0] through arr[4].",
        "Print arr[1], add five to it and print its new value.",
        "Read all six cells of a in row-major order and print a[1][1]."
      ],
      "timeWhy": "The eleven extractions, one addition and three outputs are bounded. Generalizing would cost O(n+rc) for n array values and an r×c matrix.",
      "spaceWhy": "The arrays contain exactly eleven integers total; all other state is constant.",
      "note": "The source uses explicit indexed extraction rather than the reference range loops. Index 1 selects the second element, and a[1][1] selects the second row and column; the bounded exercise avoids overflow in +=5.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-06": [
    {
      "id": "source-main",
      "name": "Direct string mutation — first character",
      "sourceName": "main",
      "start": 4,
      "end": 16,
      "sourceKind": "program",
      "time": "O(L) for word length L",
      "space": "O(1) auxiliary; O(L) string",
      "idea": "Change the first character of the input word in place after printing its original value.",
      "steps": [
        "Read the nonempty word into str using formatted extraction.",
        "Print the original word before editing any character.",
        "Assign x to str[0] and print the modified word."
      ],
      "timeWhy": "The extraction and two outputs traverse the string; replacing the first character takes constant time.",
      "spaceWhy": "The original string is mutated in place without any growing auxiliary buffer.",
      "note": "The contract guarantees a nonempty ASCII word so index zero denotes an existing character. This mutation is not insertion, and token extraction does not accept spaces in the word.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-07": [
    {
      "id": "source-main",
      "name": "Fixed demo — three loop forms",
      "sourceName": "main",
      "start": 4,
      "end": 26,
      "sourceKind": "demo",
      "time": "Θ(1) fixed demo; O(n) generalized",
      "space": "O(1)",
      "idea": "Run three independent counters through 0 to 4 and print the same diagnostic sequence in each loop.",
      "steps": [
        "Use a for loop with initialization, condition and increment in its header.",
        "Start io at zero and advance it explicitly in a while loop.",
        "Start ii at zero, print and increment before testing the do-while condition."
      ],
      "timeWhy": "Each of the three loops executes exactly five iterations; a generalized n-iteration version makes three linear passes.",
      "spaceWhy": "The program uses three integer counters and prints directly without storing the sequence.",
      "note": "No input is read. The fixed demo prints Dhaval plus an index on each of fifteen lines, rather than three parameterized rows. A do-while executes at least once; Practice constrains n to be positive.",
      "relatedOnly": true
    }
  ],
  "cpp-basics-08": [
    {
      "id": "source-value",
      "name": "Original helper — pass by value",
      "sourceName": "value",
      "start": 4,
      "end": 8,
      "time": "O(1) intended work; undefined behavior as written",
      "space": "O(1) local scalar",
      "idea": "Increment a local copy of an integer and print it, without changing the caller variable.",
      "steps": [
        "Pass the caller integer into the by-value parameter a.",
        "Increment a, which is independent of the caller storage.",
        "Print hello... followed by a, then reach the end without returning a value."
      ],
      "timeWhy": "Copying, incrementing and printing a bounded integer are constant work, but the missing return prevents a defined runtime guarantee.",
      "spaceWhy": "The parameter is one copied integer; there is no growing allocation.",
      "note": "Declared int but has no return statement: reaching its end is undefined behavior even if the caller ignores the result. The main fixes i=10. Practice uses a correctly returning incrementCopy function.",
      "relatedOnly": true
    },
    {
      "id": "source-reference",
      "name": "Original helper — pass by reference",
      "sourceName": "reference",
      "start": 10,
      "end": 14,
      "time": "O(1) intended work; undefined behavior as written",
      "space": "O(1) reference parameter",
      "idea": "Alias the caller integer using int &i and increment it directly before printing.",
      "steps": [
        "Bind i to the same object owned by the caller.",
        "Increment the referenced integer, attempting to update the caller value.",
        "Print hello... and the integer, then reach the end of the non-void function."
      ],
      "timeWhy": "One bounded increment and one output is constant work, but falling through this int function is undefined behavior.",
      "spaceWhy": "The reference aliases an existing scalar; no separate array or heap allocation is used.",
      "note": "The function should be void or return an int; the original has no return statement. A reference changes the caller object, unlike pass by value, but the fixed demo must not be executed as a correctness test.",
      "relatedOnly": true
    }
  ],
  "cpp-basics-09": [
    {
      "id": "source-main",
      "name": "Nested loops — solid square",
      "sourceName": "main",
      "start": 11,
      "end": 24,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Use two zero-based loops with identical n bounds to stream n rows of n stars.",
      "steps": [
        "Read n and iterate i from zero to n−1.",
        "For each i, iterate j from zero to n−1 and print a star followed by a space.",
        "Write one newline after the inner loop."
      ],
      "timeWhy": "There are exactly n² star outputs followed by n newlines.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source prints a trailing space after each token; the pattern grader ignores trailing spaces but preserves internal spaces and row breaks.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-10": [
    {
      "id": "source-main",
      "name": "Nested loops — increasing star count",
      "sourceName": "main",
      "start": 10,
      "end": 22,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Make the inner bound depend on the row index so each row gains one star.",
      "steps": [
        "Read n and iterate i from zero to n−1.",
        "Run j from zero through i inclusive, printing a spaced star.",
        "End each completed row with a newline."
      ],
      "timeWhy": "The total number of stars is 1+2+…+n=n(n+1)/2.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source prints a trailing space after each token; the pattern grader ignores trailing spaces but preserves internal spaces and row breaks.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-11": [
    {
      "id": "source-main",
      "name": "Column index — growing number triangle",
      "sourceName": "main",
      "start": 10,
      "end": 23,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Print the one-based column index instead of a constant star.",
      "steps": [
        "Read n and iterate rows i from one through n.",
        "For each row, restart j at one and print j through i.",
        "Print a newline after each increasing sequence."
      ],
      "timeWhy": "The nested loops emit n(n+1)/2 integers; for bounded n each integer has constant width.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source prints a trailing space after each token; the pattern grader ignores trailing spaces but preserves internal spaces and row breaks.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-12": [
    {
      "id": "source-main",
      "name": "Row index — repeat the current number",
      "sourceName": "main",
      "start": 10,
      "end": 19,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Use the row number as both the row length and its repeated value.",
      "steps": [
        "Read n and iterate i from one through n.",
        "For j from one through i, print i rather than j.",
        "After i copies of the row number, print a newline."
      ],
      "timeWhy": "The output contains n(n+1)/2 integers, counted by row length.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source prints a trailing space after each token; the pattern grader ignores trailing spaces but preserves internal spaces and row breaks.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-13": [
    {
      "id": "source-main",
      "name": "Descending counters — decreasing stars",
      "sourceName": "main",
      "start": 10,
      "end": 22,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Count both outer and inner loops downward so row lengths shrink from n to one.",
      "steps": [
        "Read n and start the outer counter i at n.",
        "For each positive i, count j down from i to one and print spaced stars.",
        "Print a newline; then decrease i for the next shorter row."
      ],
      "timeWhy": "The row lengths sum to n(n+1)/2, regardless of countdown order.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source prints a trailing space after each token; the pattern grader ignores trailing spaces but preserves internal spaces and row breaks.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-14": [
    {
      "id": "source-main",
      "name": "Descending rows — ascending numbers",
      "sourceName": "main",
      "start": 10,
      "end": 23,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Shrink the outer bound but restart the ascending inner counter at one for each row.",
      "steps": [
        "Read n and count i downward from n to one.",
        "For each i, count j from one through i, printing j.",
        "Print a newline before the next row becomes one item shorter."
      ],
      "timeWhy": "The n decreasing row lengths sum to n(n+1)/2 integers.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source prints a trailing space after each token; the pattern grader ignores trailing spaces but preserves internal spaces and row breaks.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-15": [
    {
      "id": "source-main",
      "name": "Three loops per row — centered pyramid",
      "sourceName": "main",
      "start": 11,
      "end": 30,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Print left padding, an odd-length star run and matching right padding.",
      "steps": [
        "For zero-based row i, print n−i−1 leading spaces.",
        "Print 2i+1 adjacent stars using the second loop.",
        "Print n−i−1 trailing spaces and then the newline."
      ],
      "timeWhy": "Each of the n rows contains exactly 2n−1 characters before its newline.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source also emits right padding; the pattern grader ignores trailing spaces but preserves leading and internal spacing.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-16": [
    {
      "id": "source-main",
      "name": "Original program — three-loop centered pyramid",
      "sourceName": "main",
      "start": 11,
      "end": 36,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Use the same three-segment row construction as lesson 15, with N as the size variable.",
      "steps": [
        "Read N and loop over i from zero through N−1.",
        "Print N−i−1 spaces, followed by 2i+1 stars.",
        "Print N−i−1 trailing spaces and a newline before the next row."
      ],
      "timeWhy": "Each row prints 2N−1 characters; N rows give quadratic output.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The original repeats lesson 15’s three-loop construction. The authored alternative uses a single inner loop with a conditional choice and no trailing padding. Keep it as the default alternative; both produce equivalent graded output.",
      "relatedOnly": true
    }
  ],
  "cpp-basics-17": [
    {
      "id": "source-main",
      "name": "Three loops per row — inverted pyramid",
      "sourceName": "main",
      "start": 9,
      "end": 34,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Increase symmetric padding and decrease the number of contiguous stars by two per row.",
      "steps": [
        "Read N and loop over zero-based i from zero to N−1.",
        "Print i leading spaces; count down from 2(N−i−1)+1 to one and print stars.",
        "Print i trailing spaces and end the row."
      ],
      "timeWhy": "Every row has width 2N−1, so N rows require quadratic output.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source also emits right padding; the pattern grader ignores trailing spaces but preserves leading and internal spacing.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-18": [
    {
      "id": "source-main",
      "name": "Two phases — centered star diamond",
      "sourceName": "main",
      "start": 10,
      "end": 56,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Join a growing pyramid without its widest row to a full shrinking pyramid.",
      "steps": [
        "Run the growing loop i=0 through n−2, printing n−i−1 spaces, 2i+1 stars and matching right padding.",
        "Start the shrinking loop at i=0, printing i spaces, 2(n−i−1)+1 stars and i trailing spaces.",
        "End each row with a newline; the widest row occurs only at the start of the shrinking phase."
      ],
      "timeWhy": "The two phases print n−1 and n rows of width 2n−1 respectively.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source also emits right padding; the pattern grader ignores trailing spaces but preserves leading and internal spacing. Unlike the authored single reflected-width loop, the original has two independent row loops; n=1 skips the first phase."
    }
  ],
  "cpp-basics-19": [
    {
      "id": "source-main",
      "name": "Two phases — half diamond",
      "sourceName": "main",
      "start": 14,
      "end": 31,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Concatenate increasing spaced-star rows with decreasing rows, excluding a second widest row.",
      "steps": [
        "Print rows i=0 through n−1 with i+1 stars using j≤i.",
        "Restart i at n−1 and count down to one, printing i stars per row.",
        "Write a newline after each row; the combined sequence has 2n−1 rows."
      ],
      "timeWhy": "The first phase emits n(n+1)/2 stars and the second n(n−1)/2, totaling n².",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source prints a trailing space after each token; the pattern grader ignores trailing spaces but preserves internal spaces and row breaks. The original uses two phases instead of the reference reflected-width loop."
    }
  ],
  "cpp-basics-20": [
    {
      "id": "source-main",
      "name": "Parity check — alternating binary triangle",
      "sourceName": "main",
      "start": 10,
      "end": 26,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Use the parity of zero-based row plus column indices to select each printed bit.",
      "steps": [
        "Read n and loop over i from zero through n−1.",
        "For each j from zero through i, test (i+j)%2; print 1 for even and 0 for odd.",
        "End each row with a newline; adjacent columns and successive row starts alternate."
      ],
      "timeWhy": "The parity calculation takes constant work for each of n(n+1)/2 cells.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source prints a trailing space after each token; the pattern grader ignores trailing spaces but preserves internal spaces and row breaks.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-21": [
    {
      "id": "source-main",
      "name": "Mirror loops — number wings",
      "sourceName": "main",
      "start": 11,
      "end": 31,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Print ascending digits, an even-width shrinking gap, and descending digits.",
      "steps": [
        "For row i from one through n, print j=1 through i without spaces.",
        "Print exactly 2(n−i) spaces using the middle loop.",
        "Count j from i down to one to mirror the digits; then print a newline."
      ],
      "timeWhy": "For n≤9, every row has exactly 2n characters and n rows are printed.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The contract limits n to 9 so each value is a single digit. For larger n the numeric values are multiple characters and the intended fixed visual width no longer holds.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-22": [
    {
      "id": "source-main",
      "name": "Running counter — Floyd’s triangle",
      "sourceName": "main",
      "start": 10,
      "end": 24,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Keep a single counter across all rows so the numbers never reset.",
      "steps": [
        "Initialize count to zero before the outer loop.",
        "For row i from one through n, increment count before each of i outputs.",
        "Print the row newline without resetting count."
      ],
      "timeWhy": "Exactly n(n+1)/2 increments and numeric outputs occur; integer width is bounded in the exercise.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source prints a trailing space after each token; the pattern grader ignores trailing spaces but preserves internal spaces and row breaks. The commented alternative char loop is not executed and is not a separate selectable implementation.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-23": [
    {
      "id": "source-main",
      "name": "Restart character — growing alphabet triangle",
      "sourceName": "main",
      "start": 10,
      "end": 24,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Reset a mutable character to A at the beginning of every row.",
      "steps": [
        "Read n and iterate row i from one to n.",
        "Initialize count to A within the outer loop.",
        "Print count then increment it i times with the inner loop; finish with a newline."
      ],
      "timeWhy": "Each row has i letters, giving n(n+1)/2 letter outputs.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source prints a trailing space after each token; the pattern grader ignores trailing spaces but preserves internal spaces and row breaks. The intended ASCII-style consecutive uppercase alphabet and n≤26 avoid extending the printed sequence beyond Z.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-24": [
    {
      "id": "source-main",
      "name": "Restart character — decreasing alphabet triangle",
      "sourceName": "main",
      "start": 10,
      "end": 24,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Count the row length downward while restarting the alphabet at A.",
      "steps": [
        "Read n and iterate i down from n to one.",
        "Initialize count to A within each row.",
        "Print and increment count i times, then write the newline."
      ],
      "timeWhy": "The decreasing lengths sum to n(n+1)/2 letters.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source prints a trailing space after each token; the pattern grader ignores trailing spaces but preserves internal spaces and row breaks. With n≤26, the printed letters stay within A through Z on the intended character encoding.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-25": [
    {
      "id": "source-main",
      "name": "Shared row character — repeated alphabet triangle",
      "sourceName": "main",
      "start": 10,
      "end": 26,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Keep a character outside the row loop and advance it only after completing a row.",
      "steps": [
        "Initialize count to A before visiting rows i=1 through n.",
        "For each row print count i times without changing it inside the inner loop.",
        "Increment count once, then terminate the row with a newline."
      ],
      "timeWhy": "The output requires n(n+1)/2 letters, with only n character increments.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source prints a trailing space after each token; the pattern grader ignores trailing spaces but preserves internal spaces and row breaks. The character is tied to the row rather than the column; n≤26 keeps printed ASCII letters uppercase.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-26": [
    {
      "id": "source-main",
      "name": "Single letter loop — palindromic pyramid",
      "sourceName": "main",
      "start": 11,
      "end": 41,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Advance one character to the middle of a row, then reverse its increment direction.",
      "steps": [
        "For zero-based row i print N−i−1 spaces and set ch to A.",
        "Set breakpoint=(2i+1)/2, then print ch through 2i+1 iterations, incrementing before the breakpoint and decrementing afterwards.",
        "Print N−i−1 trailing spaces and a newline."
      ],
      "timeWhy": "The three row segments total 2N−1 characters per row.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source also emits right padding; the pattern grader ignores trailing spaces but preserves leading and internal spacing. The ascending and descending letters are produced in a single loop (the reference uses separate loops); n≤26 keeps the printed sequence uppercase."
    }
  ],
  "cpp-basics-27": [
    {
      "id": "source-main",
      "name": "Related original — fixed E suffix triangle",
      "sourceName": "main",
      "start": 10,
      "end": 22,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Extend the start of the letter range backward each row while keeping E as its fixed final character.",
      "steps": [
        "Read n and visit zero-based rows i=0 through n−1.",
        "Initialize j to E−i on every row.",
        "Print j followed by a space while incrementing it through E, then print a newline."
      ],
      "timeWhy": "For the bounded input sizes the row lengths are 1 through n, totaling n(n+1)/2 characters before separators.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The literal E makes the original agree with Practice only when n=5. For n<5 it begins with the wrong suffix; for n>5 it includes characters before A. The reference computes the final letter from n. Trailing spaces alone do not fix this mismatch.",
      "relatedOnly": true
    }
  ],
  "cpp-basics-28": [
    {
      "id": "source-main",
      "name": "Two phases — hollow hourglass wings",
      "sourceName": "main",
      "start": 15,
      "end": 62,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Shrink the two star blocks while the gap expands, then mirror by growing both blocks.",
      "steps": [
        "For i=0 through N−1, print N−i stars, 2i spaces and N−i stars.",
        "For i=0 through N−1 again, print i+1 stars, 2(N−i)−2 spaces and i+1 stars.",
        "End each row with a newline; the two narrowest rows are consecutive duplicates."
      ],
      "timeWhy": "Both phases print N rows of 2N characters, for 4N² output cells.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The original uses separate phase loops rather than a reflected row index. It prints 2N rows including both narrowest rows; for N=1 the two rows are both **."
    }
  ],
  "cpp-basics-29": [
    {
      "id": "source-main",
      "name": "Two phases — butterfly wings",
      "sourceName": "main",
      "start": 14,
      "end": 53,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Grow paired star wings to a fully filled middle row, then shrink them without repeating that middle.",
      "steps": [
        "For i=1 through n, print i stars, 2(n−i) spaces and i stars.",
        "For i=1 through n−1, print n−i stars, 2i spaces and n−i stars.",
        "Print a newline per row; the second phase excludes the widest row."
      ],
      "timeWhy": "The combined 2n−1 rows each contain 2n characters.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The original uses separate growing and shrinking phases; the reference computes a reflected width in one outer loop. For n=1 the shrinking phase is empty and the output is one row **."
    }
  ],
  "cpp-basics-30": [
    {
      "id": "source-main",
      "name": "Boundary predicate — hollow square",
      "sourceName": "main",
      "start": 10,
      "end": 27,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Check every coordinate for membership in any one of the four outside edges.",
      "steps": [
        "Read n and iterate i and j from zero to n−1.",
        "Print a star if i or j is zero or n−1; otherwise print one space.",
        "After all n columns, emit a newline before moving to the next row."
      ],
      "timeWhy": "Both nested loops run n iterations, making n² constant-time boundary tests.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source writes one character per grid position, no extra inter-star spaces. For n=1 every coordinate is an edge; for n=2 there are no interior cells.",
      "editorialIndex": 0
    }
  ],
  "cpp-basics-31": [
    {
      "id": "source-main",
      "name": "Nearest-edge distance — concentric numbers",
      "sourceName": "main",
      "start": 12,
      "end": 30,
      "sourceKind": "program",
      "time": "Θ(n²) output cells/tokens",
      "space": "O(1) auxiliary (streamed output)",
      "idea": "Compute the number at each cell from its minimum distance to the four boundaries.",
      "steps": [
        "Read n and visit all (2n−1)² coordinates.",
        "Compute top=i, left=j, down=2n−2−i and right=2n−2−j.",
        "Print n minus the minimum of those four distances and terminate each row with a newline."
      ],
      "timeWhy": "There are (2n−1)² cells and four scalar distance calculations per cell; bounded numbers have constant output width.",
      "spaceWhy": "Only a few scalar loop counters are stored; rows are streamed directly without a matrix or string buffer.",
      "note": "The source prints a trailing space after each token; the pattern grader ignores trailing spaces but preserves internal spaces and row breaks. Unlike the authored maximum distance from the center, this source measures minimum distance to an edge. Both place n on the border and 1 at the center."
    }
  ]
}
