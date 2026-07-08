export const confirmAction = ({ title, message }) => {
  return window.confirm(`${title}\n\n${message}\n\nVoulez-vous continuer ?`);
};
