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
  "strings-anagram": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — sorting",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 14,
      "time": "O(n log n)",
      "space": "O(n) including copies",
      "idea": "Sort both equal-length strings and compare.",
      "timeWhy": "Two sorts dominate a linear comparison.",
      "spaceWhy": "Strings passed by value; typical sort stack O(log n).",
      "note": ""
    },
    {
      "id": "source-optimal",
      "name": "Optimal — frequency counts",
      "sourceName": "optimal",
      "start": 17,
      "end": 33,
      "time": "O(n)",
      "space": "O(n) including copies",
      "idea": "Increment frequencies for the first string and decrement for the second.",
      "timeWhy": "One scan plus 26 constant-time checks.",
      "spaceWhy": "26 counters alone are O(1); by-value strings add O(n).",
      "note": "Requires lowercase English letters."
    }
  ],
  "strings-rotation": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — all rotations",
      "sourceName": "bruteForce",
      "start": 5,
      "end": 16,
      "time": "O(n²)",
      "space": "O(n)",
      "idea": "Build and compare each possible cyclic rotation.",
      "timeWhy": "n rotations, each O(n) to construct and compare.",
      "spaceWhy": "Copied strings and one rotation.",
      "note": "Empty strings return false in this implementation."
    },
    {
      "id": "source-optimal",
      "name": "Optimal (source name) — doubled string search",
      "sourceName": "optimal",
      "start": 19,
      "end": 29,
      "time": "O(n²) worst (naive find)",
      "space": "O(n)",
      "idea": "Search for goal in two consecutive copies of s.",
      "timeWhy": "Concatenation is linear; std::string::find does not guarantee linear worst-case search. A naive implementation may compare O(n²) characters.",
      "spaceWhy": "Doubled string and by-value input copies.",
      "note": "Stores find result in int instead of comparing size_t with string::npos; use the reference for portable behavior."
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
  "astr-min-parentheses-add": [
    {
      "id": "source-minaddtomakevalidstack",
      "name": "Stack",
      "sourceName": "minAddToMakeValidStack",
      "start": 54,
      "end": 70,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Remove matching pairs; the stack holds unmatched brackets.",
      "timeWhy": "One pass with at most one push or pop per character.",
      "spaceWhy": "Up to n unmatched brackets.",
      "note": "",
      "editorialIndex": 1
    },
    {
      "id": "source-minaddtomakevalidoptimized",
      "name": "Two counters",
      "sourceName": "minAddToMakeValidOptimized",
      "start": 76,
      "end": 98,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Track unmatched opens and closes separately.",
      "timeWhy": "One constant-time update per character.",
      "spaceWhy": "Two counters.",
      "note": "Assumes only parentheses.",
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
  ]
}
