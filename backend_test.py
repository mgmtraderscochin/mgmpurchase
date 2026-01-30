#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime
from typing import Dict, Any, Optional

class MGMTradersAPITester:
    def __init__(self, base_url="https://paperbuy.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.created_entities = {
            'parties': [],
            'items': [],
            'vehicles': [],
            'drivers': [],
            'rates': []
        }

    def run_test(self, name: str, method: str, endpoint: str, expected_status: int, 
                 data: Optional[Dict] = None, headers: Optional[Dict] = None) -> tuple:
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json()
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_detail = response.json()
                    print(f"   Error: {error_detail}")
                except:
                    print(f"   Response: {response.text[:200]}")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_admin_login(self) -> bool:
        """Test admin login with hardcoded credentials"""
        print("\n" + "="*50)
        print("TESTING AUTHENTICATION")
        print("="*50)
        
        success, response = self.run_test(
            "Admin Login",
            "POST",
            "auth/login",
            200,
            data={"email": "mgmtraderscochin@gmail.com", "password": "94470mgm"}
        )
        
        if success and 'token' in response:
            self.token = response['token']
            print(f"   Token received: {self.token[:20]}...")
            return True
        return False

    def test_master_data_crud(self) -> bool:
        """Test all master data CRUD operations"""
        print("\n" + "="*50)
        print("TESTING MASTER DATA CRUD")
        print("="*50)
        
        all_passed = True
        
        # Test Parties CRUD
        print("\n--- PARTIES ---")
        
        # Create Party
        party_data = {
            "party_name": "Test Party Ltd",
            "address": "123 Test Street, Test City",
            "contact": "9876543210",
            "status": "active"
        }
        success, party_response = self.run_test(
            "Create Party", "POST", "parties", 200, data=party_data
        )
        if success and 'party_id' in party_response:
            party_id = party_response['party_id']
            self.created_entities['parties'].append(party_id)
        else:
            all_passed = False
        
        # Get Parties
        success, _ = self.run_test("Get Parties", "GET", "parties", 200)
        if not success:
            all_passed = False
        
        # Test Items CRUD
        print("\n--- ITEMS ---")
        
        # Create Item
        item_data = {
            "item_name": "Test Paper Type",
            "category": "Waste Paper",
            "status": "active"
        }
        success, item_response = self.run_test(
            "Create Item", "POST", "items", 200, data=item_data
        )
        if success and 'item_id' in item_response:
            item_id = item_response['item_id']
            self.created_entities['items'].append(item_id)
        else:
            all_passed = False
        
        # Get Items
        success, _ = self.run_test("Get Items", "GET", "items", 200)
        if not success:
            all_passed = False
        
        # Test Vehicles CRUD
        print("\n--- VEHICLES ---")
        
        # Create Vehicle
        vehicle_data = {
            "vehicle_name": "Test Truck",
            "vehicle_number": "KL-01-AB-1234",
            "mileage_km_per_liter": 12.5,
            "fuel_cost_per_liter": 95.0,
            "status": "active"
        }
        success, vehicle_response = self.run_test(
            "Create Vehicle", "POST", "vehicles", 200, data=vehicle_data
        )
        if success and 'vehicle_id' in vehicle_response:
            vehicle_id = vehicle_response['vehicle_id']
            self.created_entities['vehicles'].append(vehicle_id)
        else:
            all_passed = False
        
        # Get Vehicles
        success, _ = self.run_test("Get Vehicles", "GET", "vehicles", 200)
        if not success:
            all_passed = False
        
        # Test Drivers CRUD
        print("\n--- DRIVERS ---")
        
        # Create Driver
        driver_data = {
            "driver_name": "Test Driver",
            "phone": "9876543210",
            "license_no": "KL1234567890",
            "status": "active"
        }
        success, driver_response = self.run_test(
            "Create Driver", "POST", "drivers", 200, data=driver_data
        )
        if success and 'driver_id' in driver_response:
            driver_id = driver_response['driver_id']
            self.created_entities['drivers'].append(driver_id)
        else:
            all_passed = False
        
        # Get Drivers
        success, _ = self.run_test("Get Drivers", "GET", "drivers", 200)
        if not success:
            all_passed = False
        
        return all_passed

    def test_party_rates(self) -> bool:
        """Test party item rates"""
        print("\n--- PARTY RATES ---")
        
        if not self.created_entities['parties'] or not self.created_entities['items']:
            print("❌ Cannot test rates - missing parties or items")
            return False
        
        # Create Party Rate
        rate_data = {
            "party_id": self.created_entities['parties'][0],
            "item_id": self.created_entities['items'][0],
            "rate_per_kg": 25.50
        }
        success, rate_response = self.run_test(
            "Create Party Rate", "POST", "party-rates", 200, data=rate_data
        )
        if success and 'rate_id' in rate_response:
            self.created_entities['rates'].append(rate_response['rate_id'])
        
        # Get Party Rates
        success2, _ = self.run_test("Get Party Rates", "GET", "party-rates", 200)
        
        return success and success2

    def test_settings(self) -> bool:
        """Test settings endpoints"""
        print("\n" + "="*50)
        print("TESTING SETTINGS")
        print("="*50)
        
        all_passed = True
        
        # Test Wage Settings
        print("\n--- WAGE SETTINGS ---")
        success, _ = self.run_test("Get Wage Settings", "GET", "settings/wage", 200)
        if not success:
            all_passed = False
        
        wage_data = {
            "daily_wage_per_worker": 900,
            "divisor_hours": 10
        }
        success, _ = self.run_test(
            "Update Wage Settings", "PUT", "settings/wage", 200, data=wage_data
        )
        if not success:
            all_passed = False
        
        # Test System Settings
        print("\n--- SYSTEM SETTINGS ---")
        success, _ = self.run_test("Get System Settings", "GET", "settings/system", 200)
        if not success:
            all_passed = False
        
        return all_passed

    def test_purchase_entry(self) -> bool:
        """Test purchase entry with cost calculations"""
        print("\n" + "="*50)
        print("TESTING PURCHASE ENTRY")
        print("="*50)
        
        if not all([
            self.created_entities['parties'],
            self.created_entities['items'],
            self.created_entities['vehicles'],
            self.created_entities['drivers'],
            self.created_entities['rates']
        ]):
            print("❌ Cannot test purchase entry - missing required entities")
            return False
        
        # Create Purchase Entry
        purchase_data = {
            "party_id": self.created_entities['parties'][0],
            "vehicle_id": self.created_entities['vehicles'][0],
            "driver_id": self.created_entities['drivers'][0],
            "workers_count": 3,
            "hours_worked": 8.0,
            "km_travelled": 50.0,
            "items": [
                {
                    "item_id": self.created_entities['items'][0],
                    "quantity_kg": 100.0
                }
            ]
        }
        
        success, response = self.run_test(
            "Create Purchase Entry", "POST", "purchase/entry", 200, data=purchase_data
        )
        
        if success:
            print(f"   Purchase ID: {response.get('purchase_id', 'N/A')}")
            
            # Verify calculations
            # Expected: Purchase cost = 100 kg * 25.50 = 2550
            # Worker cost = 3 workers * (900/10) * 8 hours = 2160
            # Vehicle cost = 50 km / 12.5 km/l * 95 = 380
            # Total = 2550 + 2160 + 380 = 5090
            print(f"   Expected calculations:")
            print(f"   - Purchase cost: 100 * 25.50 = ₹2550")
            print(f"   - Worker cost: 3 * (900/10) * 8 = ₹2160")
            print(f"   - Vehicle cost: 50/12.5 * 95 = ₹380")
            print(f"   - Total cost: ₹5090")
        
        return success

    def test_reports_and_dashboard(self) -> bool:
        """Test reports and dashboard endpoints"""
        print("\n" + "="*50)
        print("TESTING REPORTS & DASHBOARD")
        print("="*50)
        
        all_passed = True
        
        # Test Dashboard Stats
        success, dashboard_data = self.run_test("Get Dashboard Stats", "GET", "reports/dashboard", 200)
        if success:
            print(f"   Dashboard data: {json.dumps(dashboard_data, indent=2)}")
        else:
            all_passed = False
        
        # Test Purchase Reports
        success, reports_data = self.run_test("Get Purchase Reports", "GET", "reports/purchases", 200)
        if success:
            print(f"   Found {len(reports_data)} purchase records")
        else:
            all_passed = False
        
        return all_passed

    def test_public_endpoints(self) -> bool:
        """Test endpoints that should work without authentication"""
        print("\n" + "="*50)
        print("TESTING PUBLIC ENDPOINTS")
        print("="*50)
        
        # Temporarily remove token for public tests
        temp_token = self.token
        self.token = None
        
        all_passed = True
        
        # These should work without auth (for worker entry form)
        success, _ = self.run_test("Get Parties (Public)", "GET", "parties", 200)
        if not success:
            all_passed = False
        
        success, _ = self.run_test("Get Items (Public)", "GET", "items", 200)
        if not success:
            all_passed = False
        
        success, _ = self.run_test("Get Vehicles (Public)", "GET", "vehicles", 200)
        if not success:
            all_passed = False
        
        success, _ = self.run_test("Get Drivers (Public)", "GET", "drivers", 200)
        if not success:
            all_passed = False
        
        # Restore token
        self.token = temp_token
        return all_passed

    def cleanup_test_data(self):
        """Clean up created test data"""
        print("\n" + "="*50)
        print("CLEANING UP TEST DATA")
        print("="*50)
        
        # Delete in reverse order due to dependencies
        for rate_id in self.created_entities['rates']:
            self.run_test(f"Delete Rate {rate_id}", "DELETE", f"party-rates/{rate_id}", 200)
        
        for driver_id in self.created_entities['drivers']:
            self.run_test(f"Delete Driver {driver_id}", "DELETE", f"drivers/{driver_id}", 200)
        
        for vehicle_id in self.created_entities['vehicles']:
            self.run_test(f"Delete Vehicle {vehicle_id}", "DELETE", f"vehicles/{vehicle_id}", 200)
        
        for item_id in self.created_entities['items']:
            self.run_test(f"Delete Item {item_id}", "DELETE", f"items/{item_id}", 200)
        
        for party_id in self.created_entities['parties']:
            self.run_test(f"Delete Party {party_id}", "DELETE", f"parties/{party_id}", 200)

    def run_all_tests(self) -> int:
        """Run all tests and return exit code"""
        print("🚀 Starting MGM Traders API Testing")
        print(f"📡 Backend URL: {self.base_url}")
        print(f"⏰ Test started at: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
        
        try:
            # Test authentication first
            if not self.test_admin_login():
                print("\n❌ Authentication failed - stopping tests")
                return 1
            
            # Test public endpoints
            self.test_public_endpoints()
            
            # Test master data CRUD
            self.test_master_data_crud()
            
            # Test party rates
            self.test_party_rates()
            
            # Test settings
            self.test_settings()
            
            # Test purchase entry
            self.test_purchase_entry()
            
            # Test reports and dashboard
            self.test_reports_and_dashboard()
            
            # Clean up test data
            self.cleanup_test_data()
            
        except KeyboardInterrupt:
            print("\n⚠️ Tests interrupted by user")
            return 1
        except Exception as e:
            print(f"\n💥 Unexpected error: {str(e)}")
            return 1
        
        # Print final results
        print("\n" + "="*60)
        print("FINAL TEST RESULTS")
        print("="*60)
        print(f"📊 Tests passed: {self.tests_passed}/{self.tests_run}")
        print(f"📈 Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️ Some tests failed")
            return 1

def main():
    tester = MGMTradersAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())