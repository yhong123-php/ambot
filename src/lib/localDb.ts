// localStorage-based database utility replacing Supabase

function generateId(): string {
  return crypto.randomUUID?.() ?? Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function getTable(tableName: string): any[] {
  try {
    const raw = localStorage.getItem(`db_${tableName}`);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function setTable(tableName: string, data: any[]): void {
  localStorage.setItem(`db_${tableName}`, JSON.stringify(data));
}

export const localDb = {
  getAll(table: string): any[] {
    return getTable(table);
  },

  getById(table: string, id: string): any | undefined {
    return getTable(table).find((r: any) => r.id === id);
  },

  query(table: string, filter: Record<string, any>): any[] {
    const rows = getTable(table);
    return rows.filter((row: any) =>
      Object.entries(filter).every(([key, value]) => row[key] === value)
    );
  },

  insert(table: string, record: Record<string, any>): any {
    const rows = getTable(table);
    const newRecord = {
      ...record,
      id: record.id || generateId(),
      created_at: record.created_at || new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    rows.push(newRecord);
    setTable(table, rows);
    return newRecord;
  },

  update(table: string, id: string, updates: Record<string, any>): any | null {
    const rows = getTable(table);
    const index = rows.findIndex((r: any) => r.id === id);
    if (index === -1) return null;
    rows[index] = { ...rows[index], ...updates, updated_at: new Date().toISOString() };
    setTable(table, rows);
    return rows[index];
  },

  delete(table: string, id: string): boolean {
    const rows = getTable(table);
    const filtered = rows.filter((r: any) => r.id !== id);
    if (filtered.length === rows.length) return false;
    setTable(table, filtered);
    return true;
  },

  count(table: string, filter?: Record<string, any>): number {
    if (!filter) return getTable(table).length;
    return this.query(table, filter).length;
  },

  getNextId(table: string, field: string): number {
    const rows = getTable(table);
    if (rows.length === 0) return 1;
    return Math.max(...rows.map((r: any) => r[field] || 0)) + 1;
  },
};

// Seed initial data if empty
export function seedIfEmpty() {
  if (localStorage.getItem('db_seeded')) return;

  const users = [
    { id: 'admin-001', email: 'admin@brgy.com', password: 'admin123', full_name: 'Admin User', role: 'admin' },
    { id: 'staff-001', email: 'staff@brgy.com', password: 'staff123', full_name: 'Staff User', role: 'staff' },
    { id: 'resident-001', email: 'resident@brgy.com', password: 'resident123', full_name: 'Juan Dela Cruz', role: 'resident' },
  ];
  setTable('users', users);

  users.forEach((u) => {
    localDb.insert('profiles', { id: u.id, email: u.email, full_name: u.full_name, avatar_url: null, contact_number: null, birthdate: null, birthplace: null, gender: null, civil_status: null });
  });

  localDb.insert('announcements', { title: 'Community Clean-up Drive', content: 'Join us this Saturday for the monthly community clean-up. Meet at the barangay hall at 7AM.', priority: 'Normal', created_by: 'admin-001' });
  localDb.insert('announcements', { title: 'Water Interruption Notice', content: 'Water supply will be interrupted on March 20 from 8AM to 5PM due to maintenance.', priority: 'Urgent', created_by: 'admin-001' });

  localDb.insert('residents', { user_id: 'resident-001', first_name: 'Juan', last_name: 'Dela Cruz', address: '123 Purok 1, Brgy. San Jose', contact_number: '09171234567', email: 'resident@brgy.com', household_id: 'H-001', purok: 'Purok 1', resident_id_number: 1, verified: true });
  localDb.insert('residents', { user_id: 'resident-002', first_name: 'Maria', last_name: 'Santos', address: '456 Purok 2, Brgy. San Jose', contact_number: '09181234567', email: 'maria@email.com', household_id: 'H-002', purok: 'Purok 2', resident_id_number: 2, verified: false });

  localDb.insert('service_requests', { user_id: 'resident-001', type: 'Clearance', subject: 'Barangay Clearance Request', description: 'Need clearance for employment purposes', status: 'Pending' });
  localDb.insert('service_requests', { user_id: 'resident-001', type: 'Certificate', subject: 'Certificate of Residency', description: 'Needed for school enrollment', status: 'Completed', assigned_to: 'staff-001' });

  localDb.insert('complaints', { user_id: 'resident-001', subject: 'Noise Complaint', description: 'Loud music from neighbor every night past 10PM', status: 'Filed', resolution: null, assigned_to: null });

  localDb.insert('maintenance_tasks', { reported_by: 'resident-001', title: 'Broken Streetlight', description: 'Streetlight near the health center is not working', category: 'Streetlight', location: 'Purok 3, near health center', priority: 'High', status: 'Reported' });

  localStorage.setItem('db_seeded', 'true');
}
