import { motion } from "motion/react";
import Tab from "./Tab";

function AccountOverview({ user, onSignOut }) {
  return (
    <motion.section
      key="account-info"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      className="flex w-full flex-col items-center gap-[1vw] px-[3vw]"
    >
      <h1 className="text-[2vw] font-bold text-white/85">Your account</h1>
      <p className="text-[1.2vw] text-white/75">
        {user.preview ? "Preview session" : user.username}
      </p>
      {!user.preview && (
        <p className="text-[1vw] text-white/60">{user.email}</p>
      )}
      {user.preview && (
        <p className="text-center text-[1vw] text-white/60">
          This temporary session is only for previewing the account interface.
        </p>
      )}
      <Tab onClick={onSignOut}>
        {user.preview ? "end preview session" : "sign out"}
      </Tab>
    </motion.section>
  );
}

export default AccountOverview;
