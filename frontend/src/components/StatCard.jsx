function StatCard({ title, value }) {
  return (
    <div className="bg-white rounded-xl shadow-lg p-6 hover:shadow-2xl transition duration-300">
      <h3 className="text-gray-500 text-lg">{title}</h3>

      <h1 className="text-3xl font-bold text-blue-600 mt-3">
        {value}
      </h1>
    </div>
  );
}

export default StatCard;