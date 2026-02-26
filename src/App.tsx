import React, { useEffect } from 'react';
import { useGameStore } from './store/gameStore';
import HUD from './components/UI/HUD';
import Notifications from './components/UI/Notifications';
import OfflineModal from './components/UI/OfflineModal';
import TutorialOverlay from './components/UI/TutorialOverlay';
import FarmView from './components/Farm/FarmView';
import InventoryView from './components/Inventory/InventoryView';
import BuildingsView from './components/Buildings/BuildingsView';
import OrdersView from './components/Orders/OrdersView';
import StatsView from './components/Stats/StatsView';

export default function App() {
  const { activeView, tick1s } = useGameStore(s => ({
    activeView: s.activeView,
    tick1s: s.tick1s,
  }));

  // Game loop: tick every second
  useEffect(() => {
    tick1s(); // initial tick on mount
    const id = setInterval(tick1s, 1000);
    return () => clearInterval(id);
  }, [tick1s]);

  return (
    <div className="min-h-screen bg-gray-900 text-white">
      {/* Main content area with bottom padding for HUD */}
      <div className="max-w-lg mx-auto px-4 pt-4 pb-28">
        {activeView === 'farm'      && <FarmView />}
        {activeView === 'inventory' && <InventoryView />}
        {activeView === 'buildings' && <BuildingsView />}
        {activeView === 'orders'    && <OrdersView />}
        {activeView === 'stats'     && <StatsView />}
      </div>

      {/* Fixed UI layers */}
      <TutorialOverlay />
      <HUD />
      <Notifications />
      <OfflineModal />
    </div>
  );
}
