// 共用外框
import { Alert, Card, Empty, Spin } from 'antd';

const ChartCard = ({ title, subtitle, extra, loading, error, empty, chart, height = 360 }) => {
  let body;
  if (error) {
    body = <Alert type="error" showIcon message="讀取資料失敗" description={error.message} />;
  } else if (loading) {
    body = <div style={{ height, display: 'grid', placeItems: 'center' }}><Spin /></div>;
  } else if (empty) {
    body = (
      <div style={{ height, display: 'grid', placeItems: 'center' }}>
        <Empty description="無符合篩選條件的資料" />
      </div>
    );
  } else {
    body = <div style={{ height }}>{chart}</div>;
  }

  return (
    <Card
      title={
        <div>
          <div>{title}</div>
          {subtitle && <div style={{ fontSize: 14, fontWeight: 400 }}>{subtitle}</div>}
        </div>
      }
      extra={extra}
    >
      {body}
    </Card>
  );
};

export default ChartCard;