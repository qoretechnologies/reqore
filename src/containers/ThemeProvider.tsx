import { ReactNode, useMemo } from 'react';
import { ThemeProvider } from 'styled-components';
import { useContext } from 'use-context-selector';
import { IReqoreTheme, IReqoreTypeScale } from '../constants/theme';
import CustomThemeContext from '../context/CustomThemeContext';
import ThemeContext from '../context/ThemeContext';
import { withInheritedTypeScale } from '../helpers/typeScale';
import { IReqoreCustomTheme } from '../hooks/useTheme';

const ReqoreThemeProvider = ({
  children,
  theme,
  customTheme,
}: {
  children: any;
  theme?: IReqoreTheme;
  customTheme?: IReqoreCustomTheme;
}) => {
  const _theme: IReqoreTheme = useContext(ThemeContext);
  const parentCustomTheme = useContext(CustomThemeContext);
  // What a provider publishes replaces the custom theme above it (a popover's content does not
  // take the colours of the button that opened it), but not its text sizes: a form given a type
  // scale keeps it in its menus, its messages and its drawers.
  const publishedCustomTheme = useMemo(
    () => withInheritedTypeScale(customTheme, parentCustomTheme),
    [customTheme, parentCustomTheme]
  );

  return (
    <CustomThemeContext.Provider value={publishedCustomTheme}>
      <ThemeProvider theme={theme || _theme}>{children}</ThemeProvider>
    </CustomThemeContext.Provider>
  );
};

export interface IReqoreTypeScaleScopeProps {
  /** The text sizes what it holds is drawn at (`IReqoreTypeScale`); none: its children as they are. */
  typeScale?: IReqoreTypeScale;
  children: ReactNode;
}

/**
 * Passes a container's type scale (its `customTheme.typeScale`) down to what it holds, and
 * nothing else of its custom theme: a panel or a control group whose colours stay its own still
 * gives the form inside it its text sizes. Without a type scale it draws its children as they are.
 *
 * Exported for what is drawn into a container from outside its React tree: rows a form draws in
 * a tree of its own and puts in place with a portal sit inside the panel on the page but take
 * nothing from it, so the form wraps what it draws in a scope with the panel's type scale. Import
 * it from the package's index, never from a path inside it: a second copy of the module is a
 * second context, which nothing reads.
 */
export const ReqoreTypeScaleScope = ({ typeScale, children }: IReqoreTypeScaleScopeProps) => {
  const parentCustomTheme = useContext(CustomThemeContext);
  // Always the provider, so giving a container a type scale later does not remount what it holds.
  const scoped = useMemo(
    () =>
      typeScale
        ? withInheritedTypeScale({ ...parentCustomTheme, typeScale }, parentCustomTheme)
        : parentCustomTheme,
    [typeScale, parentCustomTheme]
  );

  return <CustomThemeContext.Provider value={scoped}>{children}</CustomThemeContext.Provider>;
};

export default ReqoreThemeProvider;
