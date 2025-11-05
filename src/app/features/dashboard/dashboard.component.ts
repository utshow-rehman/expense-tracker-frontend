import { ChangeDetectionStrategy, Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent {
  stats = [
    {
      title: 'Total Expenses',
      value: '$12,345',
      change: '+12.5%',
      isPositive: false,
      icon:
        // eslint-disable-next-line max-len
        'M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
    },
    {
      title: 'Monthly Budget',
      value: '$5,000',
      change: '75% used',
      isPositive: true,
      icon:
        // eslint-disable-next-line max-len
        'M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3'
    },
    {
      title: 'Transactions',
      value: '142',
      change: '+8 today',
      isPositive: true,
      icon:
        // eslint-disable-next-line max-len
        'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2'
    },
    {
      title: 'Savings',
      value: '$2,450',
      change: '+23.1%',
      isPositive: true,
      icon: 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6'
    }
  ];

  recentTransactions = [
    {
      name: 'Grocery Shopping',
      category: 'Food',
      amount: -125.5,
      date: '2025-10-26',
      color: 'bg-red-100 text-red-600'
    },
    {
      name: 'Salary',
      category: 'Income',
      amount: 5000,
      date: '2025-10-25',
      color: 'bg-green-100 text-green-600'
    },
    {
      name: 'Netflix Subscription',
      category: 'Entertainment',
      amount: -15.99,
      date: '2025-10-24',
      color: 'bg-purple-100 text-purple-600'
    },
    {
      name: 'Gas Station',
      category: 'Transport',
      amount: -45.0,
      date: '2025-10-23',
      color: 'bg-blue-100 text-blue-600'
    },
    {
      name: 'Restaurant',
      category: 'Food',
      amount: -78.5,
      date: '2025-10-22',
      color: 'bg-red-100 text-red-600'
    }
  ];
}
