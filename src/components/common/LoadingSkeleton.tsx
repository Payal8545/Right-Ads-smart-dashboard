interface LoadingSkeletonProps {
  className?: string;
}

export default function LoadingSkeleton({ className = 'h-24' }: LoadingSkeletonProps) {
  return <div className={`skeleton ${className}`} />;
}
