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
      "editorialIndex": 0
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
      "editorialIndex": 2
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
      "editorialIndex": 1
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
      "editorialIndex": 0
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
      "editorialIndex": 1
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
      "editorialIndex": 2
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
      "editorialIndex": 0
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
      "spaceWhy": "One index.",
      "note": "",
      "editorialIndex": 1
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
      "editorialIndex": 0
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
      "editorialIndex": 1
    }
  ],
  "rotate-left-one": [
    {
      "id": "source-bruteforce",
      "name": "Brute force — temporary array",
      "sourceName": "bruteForce",
      "start": 8,
      "end": 23,
      "time": "O(n)",
      "space": "O(n)",
      "idea": "Copy shifted values into a temporary array.",
      "timeWhy": "Two linear scans.",
      "spaceWhy": "Temporary array of length n.",
      "note": "Original has an out-of-bounds read at a[n] (i <= n), and uses a nonstandard variable-length array. Study the idea; use the practice reference for valid code.",
      "editorialIndex": 0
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
      "editorialIndex": 1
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
      "editorialIndex": 0
    },
    {
      "id": "source-optimal",
      "name": "Optimal (source name) — two pointers",
      "sourceName": "optimal",
      "start": 45,
      "end": 71,
      "time": "O(n)",
      "space": "O(n) including input copy",
      "idea": "Swap each nonzero into the earliest zero position.",
      "timeWhy": "Linear scans and constant work per swap.",
      "spaceWhy": "The algorithm uses O(1) additional variables, but the function takes the vector by value, so the actual call copies O(n) elements.",
      "note": "If there is no zero, j remains −1 and the swap accesses a[-1]. Use the corrected practice reference.",
      "editorialIndex": 1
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
      "note": ""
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
      "note": ""
    },
    {
      "id": "source-optimal1",
      "name": "Optimal — arithmetic sum",
      "sourceName": "optimal1",
      "start": 35,
      "end": 43,
      "time": "O(n)",
      "space": "O(1)",
      "idea": "Subtract actual sum from n(n+1)/2.",
      "timeWhy": "One pass over input.",
      "spaceWhy": "Two sums.",
      "note": "The source uses int arithmetic; n(n+1) can overflow. Assumes distinct values from 1…n."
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
      "note": "Assumes distinct values from 1…n."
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
      "note": ""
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
      "note": ""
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
      "note": "Requires every other value to appear exactly twice."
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
      "note": ""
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
      "note": ""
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
      "note": "Only inputs 0, 1 and 2 are valid."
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
      "note": "Only inputs 0, 1 and 2 are valid."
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
  ]
}
