export type Level = 'Foundation' | 'Intermediate' | 'Advanced'
export type Module = { slug: string; title: string; count: number; level: Level; topics: string[]; folder: string }
const make = (slug: string, title: string, count: number, level: Level, folder: string, topics: string[]): Module => ({slug,title,count,level,folder,topics})
export const modules: Module[] = [
 make('basics','C++ Basics',31,'Foundation','01_BASICS',['Variables','Loops','Functions','Patterns']),
 make('stl','Standard Template Library',22,'Foundation','02_STL',['Vectors','Maps','Sets','Iterators']),
 make('maths','Mathematics',9,'Foundation','03_MATHS',['GCD','Prime numbers','Divisors','Sieve']),
 make('recursion','Recursion & Backtracking',36,'Intermediate','04_Recursion',['Call stack','Subsets','Permutations','N-Queens']),
 make('hashing','Hashing',6,'Foundation','05_Hashing',['Frequency maps','Hash tables','Counting']),
 make('sorting','Sorting',8,'Foundation','06_Sorting',['Bubble sort','Selection sort','Merge sort','Quick sort']),
 make('arrays','Arrays',41,'Foundation','07_Arrays',['Two sum','Subarrays','Prefix sums','Matrices']),
 make('binary-search','Binary Search',32,'Intermediate','08_Binary_Search',['Bounds','Rotated arrays','Search on answers']),
 make('strings','Strings',14,'Intermediate','09_Strings',['Anagrams','Palindromes','Parsing']),
 make('linked-lists','Linked Lists',32,'Intermediate','10_Linked_List',['Pointers','Singly linked lists','Doubly linked lists']),
 make('stack-queue','Stacks & Queues',32,'Intermediate','11_Stack_Queue',['LIFO','FIFO','Monotonic stacks']),
 make('bit-manipulation','Bit Manipulation',25,'Intermediate','12_bit_Manipulation',['Bit masks','XOR','Set bits']),
 make('sliding-window','Sliding Window',13,'Intermediate','13_Sliding_Window',['Fixed windows','Variable windows','Two pointers']),
 make('heaps','Heaps',12,'Intermediate','14_heaps',['Priority queues','Heap operations','Top K']),
 make('greedy','Greedy Algorithms',15,'Intermediate','15_Greedy',['Intervals','Scheduling','Greedy choices']),
 make('binary-trees','Binary Trees',35,'Intermediate','16_Binary_Trees',['Traversals','Depth','Tree paths']),
 make('bst','Binary Search Trees',14,'Intermediate','17_Binary_Search_Trees',['Search','Insertion','BST properties']),
 make('graphs','Graphs',58,'Advanced','18_Graphs',['BFS','DFS','Shortest paths','Spanning trees']),
 make('dp','Dynamic Programming',58,'Advanced','19_DP',['Memoization','Tabulation','State transitions']),
 make('advanced-strings','Advanced Strings',15,'Advanced','20_Strings_Hard',['Pattern matching','Prefix functions','String algorithms']),
]
export const repo = 'https://github.com/DhavalPanchal252/DSA-CPP'
export const sourceCount = modules.reduce((sum,m)=>sum+m.count,0)
