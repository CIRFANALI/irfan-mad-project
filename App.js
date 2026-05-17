import React, { useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
  ScrollView,
} from 'react-native';

const { width, height } = Dimensions.get('window');

// Category colors for different expense types
const CATEGORY_COLORS = {
  Food: '#FF6B6B',
  Shopping: '#45B7D1',
  Travel: '#96CEB4',
  Bills: '#FFEAA7',
  Entertainment: '#DDA0DD',
  Other: '#95A5A6',
};

// AsyncStorage keys
const STORAGE_KEYS = {
  EXPENSES: '@expenses',
  INCOME: '@income',
  BUDGET: '@budget',
};

export default function App() {
  // State for expenses list
  const [expenses, setExpenses] = useState([]);
  
  // State for income and budget
  const [income, setIncome] = useState(0);
  const [budget, setBudget] = useState(0);
  
  // State for add expense modal
  const [modalVisible, setModalVisible] = useState(false);
  
  // State for settings modal
  const [settingsModalVisible, setSettingsModalVisible] = useState(false);
  
  // State for input fields
  const [expenseTitle, setExpenseTitle] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [incomeInput, setIncomeInput] = useState('');
  const [budgetInput, setBudgetInput] = useState('');
  
  // State for selected category
  const [selectedCategory, setSelectedCategory] = useState('Food');
  
  // State for search
  const [searchQuery, setSearchQuery] = useState('');
  
  // Animation for empty state
  const [fadeAnim] = useState(new Animated.Value(1));

  // Load data from AsyncStorage on app start
  useEffect(() => {
    loadData();
  }, []);

  // Save data to AsyncStorage whenever it changes
  useEffect(() => {
    saveData();
  }, [expenses, income, budget]);

  // Calculate total expenses
  const totalExpenses = expenses.reduce((sum, expense) => sum + parseFloat(expense.amount), 0);

  // Calculate savings
  const savings = income - totalExpenses;

  // Calculate remaining budget
  const remainingBudget = budget - totalExpenses;
  const budgetExceeded = remainingBudget < 0;

  // Filter expenses based on search query
  const filteredExpenses = expenses.filter(expense =>
    expense.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Load data from AsyncStorage
  const loadData = async () => {
    try {
      const storedExpenses = await AsyncStorage.getItem(STORAGE_KEYS.EXPENSES);
      const storedIncome = await AsyncStorage.getItem(STORAGE_KEYS.INCOME);
      const storedBudget = await AsyncStorage.getItem(STORAGE_KEYS.BUDGET);

      if (storedExpenses) setExpenses(JSON.parse(storedExpenses));
      if (storedIncome) setIncome(parseFloat(storedIncome));
      if (storedBudget) setBudget(parseFloat(storedBudget));
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  // Save data to AsyncStorage
  const saveData = async () => {
    try {
      await AsyncStorage.setItem(STORAGE_KEYS.EXPENSES, JSON.stringify(expenses));
      await AsyncStorage.setItem(STORAGE_KEYS.INCOME, income.toString());
      await AsyncStorage.setItem(STORAGE_KEYS.BUDGET, budget.toString());
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  // Add new expense
  const addExpense = () => {
    if (expenseTitle.trim() === '' || expenseAmount.trim() === '') {
      return;
    }

    const newExpense = {
      id: Date.now().toString(),
      title: expenseTitle,
      amount: parseFloat(expenseAmount),
      category: selectedCategory,
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    setExpenses([newExpense, ...expenses]);
    
    // Reset input fields
    setExpenseTitle('');
    setExpenseAmount('');
    setSelectedCategory('Food');
    setModalVisible(false);
  };

  // Delete expense
  const deleteExpense = (id) => {
    setExpenses(expenses.filter((expense) => expense.id !== id));
  };

  // Save income and budget
  const saveSettings = () => {
    if (incomeInput.trim() !== '') {
      setIncome(parseFloat(incomeInput));
    }
    if (budgetInput.trim() !== '') {
      setBudget(parseFloat(budgetInput));
    }
    setIncomeInput('');
    setBudgetInput('');
    setSettingsModalVisible(false);
  };

  // Render expense item
  const renderExpenseItem = ({ item }) => (
    <Animated.View style={styles.expenseCard}>
      <View style={styles.expenseLeft}>
        <View
          style={[
            styles.categoryIndicator,
            { backgroundColor: CATEGORY_COLORS[item.category] || CATEGORY_COLORS.Other },
          ]}
        />
        <View style={styles.expenseDetails}>
          <Text style={styles.expenseTitle}>{item.title}</Text>
          <Text style={styles.expenseDate}>{item.date}</Text>
          <Text style={styles.expenseCategory}>{item.category}</Text>
        </View>
      </View>
      <View style={styles.expenseRight}>
        <Text style={styles.expenseAmount}>${item.amount.toFixed(2)}</Text>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => deleteExpense(item.id)}
        >
          <Text style={styles.deleteButtonText}>✕</Text>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );

  // Render category option
  const renderCategoryOption = (category) => (
    <TouchableOpacity
      key={category}
      style={[
        styles.categoryOption,
        selectedCategory === category && styles.categoryOptionSelected,
        selectedCategory === category && {
          backgroundColor: CATEGORY_COLORS[category],
        },
      ]}
      onPress={() => setSelectedCategory(category)}
    >
      <Text
        style={[
          styles.categoryOptionText,
          selectedCategory === category && styles.categoryOptionTextSelected,
        ]}
      >
        {category}
      </Text>
    </TouchableOpacity>
  );

  // Render empty state
  const renderEmptyState = () => (
    <Animated.View style={[styles.emptyState, { opacity: fadeAnim }]}>
      <Text style={styles.emptyStateIcon}>💸</Text>
      <Text style={styles.emptyStateTitle}>No Expenses Yet</Text>
      <Text style={styles.emptyStateText}>
        Start tracking your expenses by adding your first one!
      </Text>
    </Animated.View>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <Text style={styles.headerTitle}>Finance Tracker</Text>
          <TouchableOpacity
            style={styles.settingsButton}
            onPress={() => setSettingsModalVisible(true)}
          >
            <Text style={styles.settingsButtonText}>⚙️</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.headerSubtitle}>Manage your finances</Text>
      </View>

      {/* Summary Cards */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.summaryScroll}>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Income</Text>
          <Text style={styles.summaryValue}>${income.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Total Expenses</Text>
          <Text style={styles.summaryValue}>${totalExpenses.toFixed(2)}</Text>
        </View>
        <View style={styles.summaryCard}>
          <Text style={styles.summaryLabel}>Savings</Text>
          <Text style={[
            styles.summaryValue,
            savings < 0 && styles.negativeValue
          ]}>
            ${savings.toFixed(2)}
          </Text>
        </View>
      </ScrollView>

      {/* Budget Card */}
      <View style={[
        styles.budgetCard,
        budgetExceeded && styles.budgetCardWarning
      ]}>
        <Text style={styles.budgetLabel}>Monthly Budget</Text>
        <View style={styles.budgetRow}>
          <View>
            <Text style={styles.budgetAmount}>${budget.toFixed(2)}</Text>
            <Text style={styles.budgetSpent}>Spent: ${totalExpenses.toFixed(2)}</Text>
          </View>
          <View style={styles.budgetRemaining}>
            <Text style={styles.budgetRemainingLabel}>Remaining</Text>
            <Text style={[
              styles.budgetRemainingValue,
              budgetExceeded && styles.negativeValue
            ]}>
              ${remainingBudget.toFixed(2)}
            </Text>
          </View>
        </View>
        {budgetExceeded && (
          <Text style={styles.budgetWarning}>⚠️ Budget exceeded by ${Math.abs(remainingBudget).toFixed(2)}</Text>
        )}
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search expenses..."
          placeholderTextColor="#999"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Expense List */}
      <FlatList
        data={filteredExpenses}
        renderItem={renderExpenseItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContainer}
        ListEmptyComponent={renderEmptyState}
        showsVerticalScrollIndicator={false}
      />

      {/* Floating Add Button */}
      <TouchableOpacity
        style={styles.floatingButton}
        onPress={() => setModalVisible(true)}
      >
        <Text style={styles.floatingButtonText}>+</Text>
      </TouchableOpacity>

      {/* Add Expense Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add New Expense</Text>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={styles.modalCloseButton}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Expense Title Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Expense Title</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Grocery shopping"
                placeholderTextColor="#999"
                value={expenseTitle}
                onChangeText={setExpenseTitle}
              />
            </View>

            {/* Amount Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Amount</Text>
              <TextInput
                style={styles.input}
                placeholder="0.00"
                placeholderTextColor="#999"
                value={expenseAmount}
                onChangeText={setExpenseAmount}
                keyboardType="decimal-pad"
              />
            </View>

            {/* Category Selection */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Category</Text>
              <View style={styles.categoryContainer}>
                {Object.keys(CATEGORY_COLORS).map(renderCategoryOption)}
              </View>
            </View>

            {/* Add Button */}
            <TouchableOpacity style={styles.addButton} onPress={addExpense}>
              <Text style={styles.addButtonText}>Add Expense</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Settings Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={settingsModalVisible}
        onRequestClose={() => setSettingsModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.modalContainer}
        >
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Settings</Text>
              <TouchableOpacity onPress={() => setSettingsModalVisible(false)}>
                <Text style={styles.modalCloseButton}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Income Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Monthly Income</Text>
              <TextInput
                style={styles.input}
                placeholder="Enter your income"
                placeholderTextColor="#999"
                value={incomeInput}
                onChangeText={setIncomeInput}
                keyboardType="decimal-pad"
              />
              <Text style={styles.inputHint}>Current: ${income.toFixed(2)}</Text>
            </View>

            {/* Budget Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Monthly Budget</Text>
              <TextInput
                style={styles.input}
                placeholder="Set your budget"
                placeholderTextColor="#999"
                value={budgetInput}
                onChangeText={setBudgetInput}
                keyboardType="decimal-pad"
              />
              <Text style={styles.inputHint}>Current: ${budget.toFixed(2)}</Text>
            </View>

            {/* Save Button */}
            <TouchableOpacity style={styles.addButton} onPress={saveSettings}>
              <Text style={styles.addButtonText}>Save Settings</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F8F9FA',
  },
  
  // Header Styles
  header: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: '#FFFFFF',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  settingsButton: {
    padding: 8,
  },
  settingsButtonText: {
    fontSize: 24,
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 4,
  },

  // Summary Cards Styles
  summaryScroll: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  summaryCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginRight: 12,
    minWidth: 140,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  summaryLabel: {
    fontSize: 12,
    color: '#666',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  negativeValue: {
    color: '#FF6B6B',
  },

  // Budget Card Styles
  budgetCard: {
    marginHorizontal: 20,
    marginTop: 10,
    marginBottom: 10,
    padding: 20,
    backgroundColor: '#1A1A2E',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  budgetCardWarning: {
    backgroundColor: '#FF6B6B',
  },
  budgetLabel: {
    fontSize: 14,
    color: '#888',
    marginBottom: 12,
  },
  budgetRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  budgetAmount: {
    fontSize: 28,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  budgetSpent: {
    fontSize: 12,
    color: '#888',
  },
  budgetRemaining: {
    alignItems: 'flex-end',
  },
  budgetRemainingLabel: {
    fontSize: 12,
    color: '#888',
    marginBottom: 4,
  },
  budgetRemainingValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  budgetWarning: {
    marginTop: 12,
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
    textAlign: 'center',
  },

  // Search Bar Styles
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  searchInput: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    fontSize: 16,
    color: '#1A1A2E',
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },

  // List Styles
  listContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },

  // Expense Card Styles
  expenseCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  expenseLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIndicator: {
    width: 4,
    height: 50,
    borderRadius: 2,
    marginRight: 12,
  },
  expenseDetails: {
    flex: 1,
  },
  expenseTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 4,
  },
  expenseDate: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  expenseCategory: {
    fontSize: 11,
    color: '#666',
    textTransform: 'capitalize',
  },
  expenseRight: {
    alignItems: 'flex-end',
  },
  expenseAmount: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1A1A2E',
    marginBottom: 8,
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FF6B6B',
    justifyContent: 'center',
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  // Empty State Styles
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 60,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 8,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#666',
    textAlign: 'center',
    paddingHorizontal: 40,
  },

  // Floating Button Styles
  floatingButton: {
    position: 'absolute',
    bottom: 30,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#1A1A2E',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  floatingButtonText: {
    fontSize: 32,
    fontWeight: '300',
    color: '#FFFFFF',
    lineHeight: 36,
  },

  // Modal Styles
  modalContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1A1A2E',
  },
  modalCloseButton: {
    fontSize: 24,
    color: '#666',
    fontWeight: '300',
  },

  // Input Styles
  inputContainer: {
    marginBottom: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A1A2E',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#1A1A2E',
    backgroundColor: '#FAFAFA',
  },
  inputHint: {
    fontSize: 12,
    color: '#999',
    marginTop: 4,
  },

  // Category Selection Styles
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  categoryOption: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F0F0F0',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    marginRight: 8,
    marginBottom: 8,
  },
  categoryOptionSelected: {
    borderColor: '#1A1A2E',
  },
  categoryOptionText: {
    fontSize: 12,
    color: '#666',
    fontWeight: '500',
  },
  categoryOptionTextSelected: {
    color: '#FFFFFF',
    fontWeight: '600',
  },

  // Add Button Styles
  addButton: {
    backgroundColor: '#1A1A2E',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 6,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});
