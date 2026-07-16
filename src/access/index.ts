import type { Access } from 'payload'

/** Anyone can read published/public content — used for menu, posts, events, etc. */
export const anyoneCanRead: Access = () => true

/** Only logged-in admin/staff users can create, update, delete. */
export const staffOnly: Access = ({ req: { user } }) => Boolean(user)

/** Only users with role === 'admin' can act. Use for Users collection, Site Settings. */
export const adminOnly: Access = ({ req: { user } }) => Boolean(user && user.role === 'admin')

/** Public can create (e.g. Reservations, Poll votes, contact form submissions), staff can read/manage. */
export const publicCreateStaffManage = {
  create: () => true,
  read: staffOnly,
  update: staffOnly,
  delete: adminOnly,
}
