import type { ReactNode, FC } from "react";
import { memo } from "react";
interface IPcrops {
  children?: ReactNode;
}
// 直接对props进行类型约束
const Navibar: FC<IPcrops> = () => {
  return <div>Navibar</div>;
};

export default memo(Navibar);
