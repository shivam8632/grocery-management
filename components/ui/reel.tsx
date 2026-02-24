"use client";

import { ReactNode } from "react";

interface ReelProps {
  children?: ReactNode;
  className?: string;
  data?: any[];
  [key: string]: any;
}

export function Reel({ children, className, data, ...props }: ReelProps) {
  return <div className={className} {...props}>{children}</div>;
}

interface ReelContainerProps {
  children?: ReactNode;
  className?: string;
  data?: any[];
  [key: string]: any;
}

export function ReelContainer({ children, className, data, ...props }: ReelContainerProps) {
  return <div className={className} {...props}>{children}</div>;
}

interface ReelContentProps {
  children?: ReactNode | ((item: any) => ReactNode);
  className?: string;
  data?: any[];
  [key: string]: any;
}

export function ReelContent({ children, className, data, ...props }: ReelContentProps) {
  if (typeof children === 'function' && data) {
    return <div className={className} {...props}>{data.map(children as (item: any) => ReactNode)}</div>;
  }
  return <div className={className} {...props}>{children as ReactNode}</div>;
}

export function ReelItem({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

export function ReelImage({ src, alt, className }: { src: string; alt?: string; className?: string }) {
  return <img src={src} alt={alt} className={className} />;
}

export function ReelVideo({ src, className }: { src: string; className?: string }) {
  return <video src={src} className={className} controls />;
}

export function ReelControls({ children, className }: { children?: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

export function ReelNavigation({ children, className }: { children?: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}

export function ReelPlayButton({ onClick, className }: { onClick?: () => void; className?: string }) {
  return <button onClick={onClick} className={className} />;
}

export function ReelMuteButton({ onClick, className }: { onClick?: () => void; className?: string }) {
  return <button onClick={onClick} className={className} />;
}

export function ReelProgress({ progress, className }: { progress?: number; className?: string }) {
  return <div className={className} style={progress !== undefined ? { width: `${progress}%` } : {}} />;
}

export function ReelFooter({ children, className }: { children?: ReactNode; className?: string }) {
  return <div className={className}>{children}</div>;
}
