export const routes = {
  home: '/',
  about: '/about',
  digitalPayments: '/features/digital-payments',
  creditCard: '/features/credit-card',
  atmServices: '/features/atm-services',
  investments: '/features/investments',
  login: '/login',
  managerLogin: '/manager/login',
  signup: '/signup',
  admin: '/admin',
  adminLogin: '/admin/login',
  adminSignup: '/admin/signup',
  adminCustomers: '/admin/customers',
  adminTransactions: '/admin/transactions',
  adminManagers: '/admin/managers',
  manager: '/manager',
  managerCustomers: '/manager/customers',
  managerTransactions: '/manager/transactions',
  customer: '/account',
}

export function dashboardPathFor(role) {
  if (role === 'admin') return routes.admin
  return routes.manager
}

export function dashboardPathForView(role, view) {
  if (role === 'manager') {
    if (view === 'customers') return routes.managerCustomers
    if (view === 'transactions') return routes.managerTransactions
    return routes.manager
  }
  if (role !== 'admin') return routes.customer
  if (view === 'adminSignup') return routes.adminSignup
  if (view === 'managers') return routes.adminManagers
  if (view === 'customers') return routes.adminCustomers
  if (view === 'transactions') return routes.adminTransactions
  return routes.admin
}

export function viewForPath(path) {
  if (path === routes.adminSignup) return 'adminSignup'
  if (path === routes.adminManagers) return 'managers'
  if (path === routes.adminCustomers) return 'customers'
  if (path === routes.adminTransactions) return 'transactions'
  if (path === routes.managerCustomers) return 'customers'
  if (path === routes.managerTransactions) return 'transactions'
  return 'overview'
}
