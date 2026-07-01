import React from 'react';
import { Text, TextProps } from 'react-native';

export interface ArabicTextProps extends TextProps {
  children: React.ReactNode;
}

export const ArabicText: React.FC<ArabicTextProps> = ({ children, style, ...props }) => {
  return (
    <Text style={[{ textAlign: 'right' }, style]} {...props}>
      {children}
    </Text>
  );
};
