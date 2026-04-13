function AdminPanel({ adminData }) {
  const users = adminData?.users || [];
  const products = adminData?.products || [];

  return (
    <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Admin Panel</p>
          <h2 className="mt-2 text-2xl font-semibold text-slate-900">All users and products</h2>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="text-lg font-semibold text-slate-900">Users</h3>
          <div className="mt-4 space-y-3">
            {users.length ? (
              users.map((user) => (
                <div key={user._id} className="rounded-3xl bg-white p-4 shadow-sm">
                  <p className="font-semibold text-slate-900">{user.name}</p>
                  <p className="text-sm text-slate-500">{user.email}</p>
                  <p className="text-sm text-slate-500">Role: {user.role}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No users available.</p>
            )}
          </div>
        </div>

        <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
          <h3 className="text-lg font-semibold text-slate-900">Products</h3>
          <div className="mt-4 space-y-3">
            {products.length ? (
              products.map((product) => (
                <div key={product._id} className="rounded-3xl bg-white p-4 shadow-sm">
                  <p className="font-semibold text-slate-900">{product.productName}</p>
                  <p className="text-sm text-slate-500">Status: {product.status}</p>
                  <p className="text-sm text-slate-500">Expiry: {product.expiryDate ? new Date(product.expiryDate).toLocaleDateString() : 'N/A'}</p>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">No products found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminPanel;
