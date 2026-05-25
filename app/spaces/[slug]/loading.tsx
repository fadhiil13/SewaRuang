import SkeletonCard from '@/components/common/Skeletoncard';

export default function SpaceDetailLoading() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <SkeletonCard variant="detail" />
    </div>
  );
}