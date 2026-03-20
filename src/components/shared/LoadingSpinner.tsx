export default function LoadingSpinner({ size = 40 }: { size?: number }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px',
      width: '100%',
    }}>
      <div
        className="spinner"
        style={{ width: size, height: size }}
      />
    </div>
  );
}
