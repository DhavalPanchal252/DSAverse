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
      "sourceName": "memoization + fibo",
      "start": 17,
      "end": 33,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Cache F(i) so recursive calls reuse solved states.",
      "timeWhy": "At most n+1 distinct states with constant nonrecursive work.",
      "spaceWhy": "Memo array plus depth-O(n) recursion stack.",
      "note": "The excerpt includes the allocation wrapper. int overflows for large n.",
      "editorialIndex": 1
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation (source attempt)",
      "sourceName": "tabulation",
      "start": 37,
      "end": 48,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Attempt to fill a table from smaller Fibonacci states.",
      "timeWhy": "Loop runs n−1 times.",
      "spaceWhy": "Vector of n+1 entries.",
      "note": "Original is incorrect: it never initializes dp[0], dp[1], and writes dp[n] instead of dp[i]. Use the practice reference.",
      "editorialIndex": 2
    },
    {
      "id": "source-spaceoptimized",
      "name": "Space-optimized bottom-up DP",
      "sourceName": "spaceOptimized",
      "start": 52,
      "end": 67,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Roll the two previous Fibonacci values forward.",
      "timeWhy": "Loop runs n−1 times.",
      "spaceWhy": "Two previous values and current.",
      "note": "The initialized values represent F(1) and F(0). int overflows for large n.",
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
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Cache ways from the two preceding step counts.",
      "timeWhy": "Each distinct step count is solved once.",
      "spaceWhy": "Memo array and recursive stack.",
      "note": "Caller must initialize dp to −1. int can overflow for large n.",
      "editorialIndex": 1
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 34,
      "end": 47,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Fill dp[i] from dp[i−1] and dp[i−2].",
      "timeWhy": "n−1 table transitions.",
      "spaceWhy": "n+1 stored values.",
      "note": "int can overflow for large n.",
      "editorialIndex": 2
    },
    {
      "id": "source-spaceoptimized",
      "name": "Space-optimized bottom-up DP",
      "sourceName": "spaceOptimized",
      "start": 53,
      "end": 68,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Only the previous two counts are needed.",
      "timeWhy": "n−1 constant-time transitions.",
      "spaceWhy": "Three scalar counts.",
      "note": "int can overflow for large n.",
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
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Minimum energy at a step is the minimum of one- and two-step transitions.",
      "timeWhy": "n unique states, each with at most two transitions.",
      "spaceWhy": "Memo array and recursive stack.",
      "note": "Caller supplies initialized memo and a valid last index.",
      "editorialIndex": 0
    },
    {
      "id": "source-tabulation",
      "name": "Bottom-up tabulation",
      "sourceName": "tabulation",
      "start": 41,
      "end": 64,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Compute minimum energy for each step in ascending order.",
      "timeWhy": "n−1 iterations with constant transition work.",
      "spaceWhy": "Vector of n energies.",
      "note": "Requires nonempty height input.",
      "editorialIndex": 1
    },
    {
      "id": "source-spaceoptimized",
      "name": "Rolling DP",
      "sourceName": "spaceOptimized",
      "start": 70,
      "end": 95,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Retain the two previous energies only.",
      "timeWhy": "n−1 iterations.",
      "spaceWhy": "Three scalar energies.",
      "note": "Requires nonempty height input.",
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
  ]
}
