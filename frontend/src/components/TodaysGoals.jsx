function TodaysGoals() {
  const goals = [
    { id: 1, task: "Solve 2 DSA Problems", completed: true },
    { id: 2, task: "Improve Resume", completed: true },
    { id: 3, task: "Practice Mock Interview", completed: false },
    { id: 4, task: "Apply to 2 Companies", completed: false },
  ];

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 mt-8">
      <h2 className="text-xl font-bold mb-5">
        🎯 Today's Goals
      </h2>

      <div className="space-y-4">
        {goals.map((goal) => (
          <div
            key={goal.id}
            className="flex items-center justify-between border-b pb-3"
          >
            <span>{goal.task}</span>

            {goal.completed ? (
              <span className="text-green-600 font-bold">Completed</span>
            ) : (
              <span className="text-red-500 font-bold">Pending</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default TodaysGoals;