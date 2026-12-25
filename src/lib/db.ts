import { openDB, IDBPDatabase } from 'idb';
import { FieldLog, PlantingCycle, Task, Transaction } from '../types';

const DB_NAME = 'padi_management_db';
const DB_VERSION = 3;

export interface PadiDB extends IDBPDatabase {
  planting_cycles: PlantingCycle;
  tasks: Task;
  transactions: Transaction;
  field_logs: FieldLog;
}

export const initDB = async () => {
  return openDB(DB_NAME, DB_VERSION, {
    upgrade(db) {
      if (!db.objectStoreNames.contains('planting_cycles')) {
        db.createObjectStore('planting_cycles', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('tasks')) {
        const taskStore = db.createObjectStore('tasks', { keyPath: 'id' });
        taskStore.createIndex('cycle_id', 'cycle_id');
      }
      if (!db.objectStoreNames.contains('transactions')) {
        const txStore = db.createObjectStore('transactions', { keyPath: 'id' });
        txStore.createIndex('cycle_id', 'cycle_id');
      }
      if (!db.objectStoreNames.contains('field_logs')) {
        const logStore = db.createObjectStore('field_logs', { keyPath: 'id' });
        logStore.createIndex('cycle_id', 'cycle_id');
      }
    },
  });
};

export const dbActions = {
  async saveCycle(cycle: PlantingCycle) {
    const db = await initDB();
    await db.put('planting_cycles', cycle);
  },
  async getCycles() {
    const db = await initDB();
    return db.getAll('planting_cycles');
  },
  async deleteCycle(id: string) {
    const db = await initDB();
    const tx = db.transaction(
      ['planting_cycles', 'tasks', 'transactions', 'field_logs'],
      'readwrite'
    );

    await tx.objectStore('planting_cycles').delete(id);

    const taskIndex = tx.objectStore('tasks').index('cycle_id');
    const tasks = await taskIndex.getAll(id);
    for (const task of tasks) {
      await tx.objectStore('tasks').delete(task.id);
    }

    const logIndex = tx.objectStore('field_logs').index('cycle_id');
    const logs = await logIndex.getAll(id);
    for (const log of logs) {
      await tx.objectStore('field_logs').delete(log.id);
    }

    const txIndex = tx.objectStore('transactions').index('cycle_id');
    const transactions = await txIndex.getAll(id);
    for (const item of transactions) {
      await tx.objectStore('transactions').put({ ...item, cycle_id: undefined });
    }

    await tx.done;
  },
  async saveTasks(tasks: Task[]) {
    const db = await initDB();
    const tx = db.transaction('tasks', 'readwrite');
    for (const task of tasks) {
      await tx.store.put(task);
    }
    await tx.done;
  },
  async getTasksByCycle(cycleId: string) {
    const db = await initDB();
    return db.getAllFromIndex('tasks', 'cycle_id', cycleId);
  },
  async getAllTasks() {
    const db = await initDB();
    return db.getAll('tasks');
  },
  async updateTask(task: Task) {
    const db = await initDB();
    await db.put('tasks', task);
  },
  async deleteTask(id: string) {
    const db = await initDB();
    await db.delete('tasks', id);
  },
  async saveFieldLog(log: FieldLog) {
    const db = await initDB();
    await db.put('field_logs', log);
  },
  async getAllFieldLogs() {
    const db = await initDB();
    return db.getAll('field_logs');
  },
  async deleteFieldLog(id: string) {
    const db = await initDB();
    await db.delete('field_logs', id);
  },
  async clearAllData() {
    const db = await initDB();
    const tx = db.transaction(
      ['planting_cycles', 'tasks', 'transactions', 'field_logs'],
      'readwrite'
    );
    await tx.objectStore('planting_cycles').clear();
    await tx.objectStore('tasks').clear();
    await tx.objectStore('transactions').clear();
    await tx.objectStore('field_logs').clear();
    await tx.done;
  },
  async exportData() {
    const db = await initDB();
    const cycles = await db.getAll('planting_cycles');
    const tasks = await db.getAll('tasks');
    const transactions = await db.getAll('transactions');
    const field_logs = await db.getAll('field_logs');
    return { cycles, tasks, transactions, field_logs };
  },
  async importData(
    data: {
      cycles: PlantingCycle[];
      tasks: Task[];
      transactions?: Transaction[];
      field_logs?: FieldLog[];
    },
    mode: 'replace' | 'merge' = 'replace'
  ) {
    const db = await initDB();
    const tx = db.transaction(
      ['planting_cycles', 'tasks', 'transactions', 'field_logs'],
      'readwrite'
    );

    if (mode === 'replace') {
      await tx.objectStore('planting_cycles').clear();
      await tx.objectStore('tasks').clear();
      await tx.objectStore('transactions').clear();
      await tx.objectStore('field_logs').clear();
    }

    for (const cycle of data.cycles) {
      await tx.objectStore('planting_cycles').put(cycle);
    }
    for (const task of data.tasks) {
      await tx.objectStore('tasks').put(task);
    }
    if (data.transactions) {
      for (const transaction of data.transactions) {
        await tx.objectStore('transactions').put(transaction);
      }
    }
    if (data.field_logs) {
      for (const log of data.field_logs) {
        await tx.objectStore('field_logs').put(log);
      }
    }
    await tx.done;
  },
  async saveTransaction(transaction: Transaction) {
    const db = await initDB();
    await db.put('transactions', transaction);
  },
  async getTransactions() {
    const db = await initDB();
    return db.getAll('transactions');
  },
  async deleteTransaction(id: string) {
    const db = await initDB();
    await db.delete('transactions', id);
  },
};
