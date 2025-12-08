import React, { useState, useEffect } from 'react';
import { GameProvider, useGame } from '@/components/game/GameProvider';
import ResourceBar from '@/components/game/ResourceBar';
import StaminaBar from '@/components/game/StaminaBar';
import BackButton from '@/components/game/BackButton';
import ActionButton from '@/components/game/ActionButton';
import MiniMapNavigation from '@/components/game/MiniMapNavigation';
import { motion, AnimatePresence } from 'framer-motion';

const CUSTOMER_NAMES = ['Tatsu', 'Hana', 'Yuki', 'Sora', 'Kaze', 'Mizu', 'Tsuki', 'Hoshi', 'Kawa', 'Mori'];
const CUSTOMER_ICONS = ['👨', '👩', '🧔', '👵', '👴', '🧑', '👧', '👦'];

function RestaurantContent() {
  const { gameState, RECIPES, removeInventory, addMoney, addReputation, incrementCustomersServed, SEASONS } = useGame();
  const [isOpen, setIsOpen] = useState(false);
  const [customers, setCustomers] = useState([]);
  const [serveResult, setServeResult] = useState(null);
  const season = SEASONS[gameState.season];

  const availableDishes = Object.values(RECIPES).filter(r => 
    gameState.unlockedRecipes.includes(r.id)
  );

  const generateCustomer = () => {
    const wantedRecipes = Object.values(RECIPES).filter(r => gameState.unlockedRecipes.includes(r.id));
    if (wantedRecipes.length === 0) return null;
    
    const wants = wantedRecipes[Math.floor(Math.random() * wantedRecipes.length)];
    const patience = Math.floor(Math.random() * 30) + 20; // 20-50 seconds
    
    return {
      id: Date.now() + Math.random(),
      name: CUSTOMER_NAMES[Math.floor(Math.random() * CUSTOMER_NAMES.length)],
      icon: CUSTOMER_ICONS[Math.floor(Math.random() * CUSTOMER_ICONS.length)],
      wants: wants,
      patience: patience,
      maxPatience: patience,
      tip: Math.floor(Math.random() * 5) + 1
    };
  };

  useEffect(() => {
    if (!isOpen) return;
    
    const interval = setInterval(() => {
      if (customers.length < 4 && Math.random() < 0.3) {
        const newCustomer = generateCustomer();
        if (newCustomer) {
          setCustomers(c => [...c, newCustomer]);
        }
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [isOpen, customers.length, gameState.unlockedRecipes]);

  useEffect(() => {
    if (!isOpen || customers.length === 0) return;

    const interval = setInterval(() => {
      setCustomers(current => 
        current.map(c => ({
          ...c,
          patience: c.patience - 1
        })).filter(c => {
          if (c.patience <= 0) {
            addReputation(-2);
            return false;
          }
          return true;
        })
      );
    }, 1000);

    return () => clearInterval(interval);
  }, [isOpen, customers.length]);

  const serveCustomer = (customer, dishId) => {
    const hasFood = (gameState.inventory[dishId] || 0) > 0;
    if (!hasFood) return;

    removeInventory(dishId, 1);
    
    const baseEarnings = customer.wants.price;
    const tipAmount = customer.tip;
    const satisfactionBonus = Math.floor(customer.wants.satisfaction / 5);
    const total = baseEarnings + tipAmount + satisfactionBonus;
    
    addMoney(total);
    addReputation(Math.ceil(customer.wants.satisfaction / 10));
    incrementCustomersServed();

    setServeResult({
      customer,
      earnings: baseEarnings,
      tip: tipAmount,
      bonus: satisfactionBonus,
      total
    });

    setCustomers(c => c.filter(cust => cust.id !== customer.id));
  };

  const closeRestaurant = () => {
    setIsOpen(false);
    setCustomers([]);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-amber-950 via-stone-900 to-stone-900 p-4 pb-24">
      <div className="max-w-lg mx-auto space-y-4">
        <BackButton />
        <ResourceBar />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-gradient-to-br from-amber-900/40 to-stone-800/40 rounded-3xl p-6 border border-amber-800/30"
        >
          <div className="text-center mb-6">
            <span className="text-5xl">🏠</span>
            <h1 className="text-2xl font-bold text-amber-100 mt-2">レストラン</h1>
            <p className="text-amber-300/60 text-sm">お客さんに縄文料理を提供します</p>
          </div>

          {!isOpen ? (
            <div className="text-center">
              <p className="text-stone-400 mb-4">
                料理の在庫を確認して開店しましょう
              </p>
              <ActionButton
                onClick={() => setIsOpen(true)}
                disabled={availableDishes.length === 0}
                variant="primary"
                size="lg"
                icon="🔔"
              >
                開店する
              </ActionButton>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center mb-4">
                <p className="text-amber-200 font-medium">営業中</p>
                <ActionButton onClick={closeRestaurant} variant="danger" size="sm">
                  閉店
                </ActionButton>
              </div>

              {/* Available dishes */}
              <div className="bg-stone-900/40 rounded-xl p-4 mb-6">
                <h3 className="text-stone-400 text-sm mb-3">在庫管理</h3>
                <div className="space-y-2">
                  {availableDishes.map(recipe => {
                    const stock = gameState.inventory[recipe.id] || 0;
                    return (
                      <div key={recipe.id} className="flex items-center justify-between bg-stone-700/50 px-3 py-2 rounded-xl">
                        <div className="flex items-center gap-2">
                          <span className="text-xl">{recipe.icon}</span>
                          <span className="text-stone-300 text-sm">{recipe.name}</span>
                        </div>
                        <span className={`text-sm font-medium ${stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                          x {stock}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Waiting customers */}
              <div className="space-y-3">
                <h3 className="text-stone-400 text-sm">待っているお客様 ({customers.length}/4)</h3>
                <AnimatePresence>
                  {customers.map(customer => {
                    const hasFood = (gameState.inventory[customer.wants.id] || 0) > 0;
                    const patiencePercent = (customer.patience / customer.maxPatience) * 100;
                    
                    return (
                      <motion.div
                        key={customer.id}
                        initial={{ x: -50, opacity: 0 }}
                        animate={{ x: 0, opacity: 1 }}
                        exit={{ x: 50, opacity: 0 }}
                        className="bg-stone-800/60 rounded-2xl p-4 border border-stone-700/30"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <span className="text-3xl">{customer.icon}</span>
                            <div>
                              <p className="text-stone-200 font-medium">{customer.name}</p>
                              <div className="flex items-center gap-2">
                                <span className="text-xl">{customer.wants.icon}</span>
                                <span className="text-stone-400 text-sm">{customer.wants.name}</span>
                              </div>
                            </div>
                          </div>
                          <ActionButton
                            onClick={() => serveCustomer(customer, customer.wants.id)}
                            disabled={!hasFood}
                            variant={hasFood ? 'success' : 'secondary'}
                            size="sm"
                          >
                            提供
                          </ActionButton>
                        </div>
                        {/* Patience bar */}
                        <div className="mt-2 h-1.5 bg-stone-700 rounded-full overflow-hidden">
                          <motion.div
                            className={`h-full ${patiencePercent > 50 ? 'bg-green-500' : patiencePercent > 25 ? 'bg-yellow-500' : 'bg-red-500'}`}
                            initial={{ width: '100%' }}
                            animate={{ width: `${patiencePercent}%` }}
                          />
                        </div>
                      </motion.div>
                    );
                  })}
                </AnimatePresence>
                {customers.length === 0 && (
                  <p className="text-stone-500 text-center py-4">お客様を待っています...</p>
                )}
              </div>
            </>
          )}
        </motion.div>

        {/* Serve result popup */}
        <AnimatePresence>
          {serveResult && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 px-4 pb-safe"
            >
              <div className="bg-gradient-to-br from-amber-900 to-stone-800 rounded-3xl p-8 max-w-sm w-full mx-auto border border-amber-700/50 text-center">
                <span className="text-6xl block">{serveResult.customer.icon}</span>
                <h3 className="text-xl font-bold text-amber-100 mt-4">お客様が満足しました！</h3>
                <p className="text-stone-400">{serveResult.customer.name}さんは{serveResult.customer.wants.name}を喜んでいます</p>
                
                <div className="mt-4 space-y-2 bg-amber-950/50 rounded-xl p-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-400">基本料金</span>
                    <span className="text-amber-300">🐚 {serveResult.earnings}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-400">チップ</span>
                    <span className="text-green-400">🐚 +{serveResult.tip}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-stone-400">満足度ボーナス</span>
                    <span className="text-green-400">🐚 +{serveResult.bonus}</span>
                  </div>
                  <div className="border-t border-amber-800 pt-2 flex justify-between font-bold">
                    <span className="text-amber-200">合計</span>
                    <span className="text-amber-400">🐚 {serveResult.total}</span>
                  </div>
                </div>
                <div className="mt-6 flex justify-center">
                  <ActionButton onClick={() => setServeResult(null)} variant="success" size="lg" className="min-w-[200px]">
                    続ける
                  </ActionButton>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <MiniMapNavigation currentPage="Restaurant" />
    </div>
  );
}

export default function Restaurant() {
  return (
    <GameProvider>
      <RestaurantContent />
    </GameProvider>
  );
}