export function renderUsers(store) {
  const users = store.getUsers();
  const branches = store.getBranches();
  const roleColors = { owner: 'info', manager: 'warning', cashier: 'success', accountant: 'info' };

  return `
    <div class="flex-between mb-lg">
      <h3 class="section-title" style="margin:0">Team Members</h3>
      <button class="btn btn-primary" onclick="showModal('Add User',\`
        <div class=\\'form-group\\'><label>Full Name</label><input class=\\'form-control\\' placeholder=\\'e.g. Jane Doe\\'></div>
        <div class=\\'form-group\\'><label>Email</label><input class=\\'form-control\\' placeholder=\\'email@example.com\\'></div>
        <div class=\\'form-row\\'>
          <div class=\\'form-group\\'><label>Role</label><select class=\\'form-control\\'>
            <option>cashier</option><option>manager</option><option>accountant</option></select></div>
          <div class=\\'form-group\\'><label>Branch</label><select class=\\'form-control\\'>
            ${branches.map(b=>`<option>${b.name}</option>`).join('')}</select></div>
        </div>\`,\`<button class=\\'btn btn-outline\\' onclick=\\'closeModal()\\'>Cancel</button>
        <button class=\\'btn btn-primary\\' onclick=\\'showToast(&quot;User added!&quot;);closeModal()\\'>Save User</button>\`)">+ Add User</button>
    </div>
    <div class="card mb-lg"><div class="table-wrap"><table><thead><tr>
      <th>Name</th><th>Email</th><th>Role</th><th>Branch</th><th>Status</th><th>Actions</th>
    </tr></thead><tbody>
      ${users.map(u => `<tr>
        <td><div class="flex gap-sm" style="align-items:center">
          <div class="user-avatar" style="width:32px;height:32px;font-size:.7rem">${u.name.split(' ').map(n=>n[0]).join('')}</div>
          <strong>${u.name}</strong></div></td>
        <td>${u.email}</td>
        <td><span class="status ${roleColors[u.role]||'info'}">${u.role}</span></td>
        <td>${u.branch}</td>
        <td><span class="status success">${u.status}</span></td>
        <td><button class="btn btn-sm btn-outline">Edit</button></td>
      </tr>`).join('')}
    </tbody></table></div></div>
    <h3 class="section-title">Branch Management</h3>
    <div class="grid grid-3">
      ${branches.map(b => `<div class="card">
        <div class="flex-between mb-md">
          <h3 style="font-size:1rem">${b.name}</h3>
          <span class="status ${b.status==='active'?'success':'warning'}">${b.status}</span>
        </div>
        <p class="text-muted" style="font-size:.9rem">📍 ${b.location}</p>
        <p class="text-muted" style="font-size:.85rem;margin-top:8px">👥 ${users.filter(u=>u.branch.includes(b.location)||u.branch===b.name).length} staff members</p>
      </div>`).join('')}
    </div>`;
}
