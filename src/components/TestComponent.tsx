import React from 'react';

const TestComponent: React.FC = () => {
  return (
    <div style={{ backgroundColor: 'green', color: 'white', padding: '20px', margin: '20px' }}>
      <h1>Test Component</h1>
      <p>If you can see this green box, the component is rendering correctly!</p>
      <div style={{ backgroundColor: 'red', padding: '10px', marginTop: '10px' }}>
        <p>This red box confirms CSS styling is working.</p>
      </div>
    </div>
  );
};

export default TestComponent;