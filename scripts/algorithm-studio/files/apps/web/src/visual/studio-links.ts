/** Related learning contracts, not claims that the demonstration runs submitted C++. */
export const studioLessonLinks:Record<string,{id:string;title:string}>={
 bubble:{id:'bubble-sort',title:'Bubble sort'},
 selection:{id:'selection-sort',title:'Selection sort'},
 insertion:{id:'insertion-sort',title:'Insertion sort'},
 binary:{id:'binary-search',title:'Binary search'},
 stack:{id:'sq-array-stack',title:'Implement a stack'},
 queue:{id:'sq-circular-queue',title:'Implement a queue'},
 list:{id:'ll-search',title:'Search in a linked list'},
 factorial:{id:'recursion-factorial',title:'Factorial with recursion'},
 preorder:{id:'bt-recursive-orders',title:'Recursive tree traversals'},
 inorder:{id:'bt-recursive-orders',title:'Recursive tree traversals'},
 bfs:{id:'graph-bfs',title:'Breadth-first search'},
 dfs:{id:'graph-dfs',title:'Depth-first search'},
 dijkstra:{id:'graph-dijkstra-heap',title:'Dijkstra (heap variant)'},
 fib:{id:'dp-fibonacci',title:'Fibonacci — DP foundations'},
}
export const studioAlgorithmsForLesson=(id:string)=>Object.entries(studioLessonLinks).filter(([,lesson])=>lesson.id===id).map(([algorithm])=>algorithm)
