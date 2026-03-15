import { LightningElement, api, wire, track } from 'lwc';
import { ShowToastEvent } from 'lightning/platformShowToastEvent';
import { getRecord } from 'lightning/uiRecordApi';
import getSummary from '@salesforce/apex/EngagementController.getSummary';
import createFollowUpTask from '@salesforce/apex/EngagementController.createFollowUpTask';

const ENGAGEMENT_NAME_FIELD = 'Engagement__c.Name';

export default class EngagementSummary extends LightningElement {
    @api recordId;
    @track summaryData;
    engagementName = '';

    @wire(getRecord, { recordId: '$recordId', fields: [ENGAGEMENT_NAME_FIELD] })
    wiredEngagement({ error, data }) {
        if (data) {
            this.engagementName = data.fields.Name.value;
        }
    }

    @wire(getSummary, { engagementId: '$recordId' })
    wiredSummary({ error, data }) {
        if (data) {
            this.summaryData = data;
        } else if (error) {
            console.error('Error fetching summary:', error);
        }
    }

    // Lógica del botón para llamar al Apex y crear la Tarea
    handleQuickCall() {
        createFollowUpTask({ engagementId: this.recordId, engagementName: this.engagementName })
            .then(() => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Success',
                        message: 'Follow-Up Call Task created successfully',
                        variant: 'success',
                    }),
                );
            })
            .catch(error => {
                this.dispatchEvent(
                    new ShowToastEvent({
                        title: 'Error creating Task',
                        message: error.body ? error.body.message : error.message,
                        variant: 'error',
                    }),
                );
            });
    }
}