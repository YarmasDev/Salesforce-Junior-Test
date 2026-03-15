public with sharing class EngagementController {
    
    @AuraEnabled(cacheable=true)
    public static EngagementSummaryData getSummary(Id engagementId) {
        EngagementSummaryData data = new EngagementSummaryData();
        
        List<Engagement__c> engList = [SELECT Related_Opportunity__r.Amount FROM Engagement__c WHERE Id = :engagementId LIMIT 1];
        if (!engList.isEmpty() && engList[0].Related_Opportunity__r != null) {
            data.opportunityAmount = engList[0].Related_Opportunity__r.Amount;
        } else {
            data.opportunityAmount = 0;
        }
        
        data.completedTasksCount = [SELECT COUNT() FROM Task WHERE WhatId = :engagementId AND Status = 'Completed'];
        data.upcomingEventsCount = [SELECT COUNT() FROM Event WHERE WhatId = :engagementId AND StartDateTime >= TODAY];
        
        return data;
    }

    @AuraEnabled
    public static void createFollowUpTask(Id engagementId, String engagementName) {
        try {
            Task newTask = new Task();
            newTask.Subject = 'Follow-up on ' + engagementName;
            newTask.WhatId = engagementId;
            newTask.ActivityDate = Date.today().addDays(1);
            newTask.TaskSubtype = 'Call';
            
            insert newTask;
        } catch (Exception e) {
            throw new AuraHandledException(e.getMessage());
        }
    }

    public class EngagementSummaryData {
        @AuraEnabled public Decimal opportunityAmount { get; set; }
        @AuraEnabled public Integer completedTasksCount { get; set; }
        @AuraEnabled public Integer upcomingEventsCount { get; set; }
    }
}