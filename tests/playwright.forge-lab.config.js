const {defineConfig,devices}=require('@playwright/test');
module.exports=defineConfig({
 testDir:__dirname,testMatch:'forge-lab-go216.browser.js',fullyParallel:false,workers:1,timeout:60000,
 expect:{timeout:12000},reporter:'list',use:{baseURL:'http://127.0.0.1:8080',trace:'off',screenshot:'off'},
 webServer:{command:'python3 -m http.server 8080 --bind 127.0.0.1 --directory ..',url:'http://127.0.0.1:8080/forge-lab.html',reuseExistingServer:!process.env.CI,timeout:15000},
 projects:[{name:'chromium-desktop',use:{...devices['Desktop Chrome']}},{name:'webkit-iphone',use:{...devices['iPhone 13']}}]
});
