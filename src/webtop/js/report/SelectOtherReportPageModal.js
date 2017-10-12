import React, {Component} from 'react';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as jsonUtility from '../utilities/jsonUtility.js';
import * as typeUtility from '../utilities/typeUtility.js';

import {getMastPageInitConfig} from './mastPageFormInitConfig';
import {getPageInitConfig} from './pageFormInitConfig';

import FontAwesome from "FontAwesome";
import ModalControl from '../components/ModalControl';
import { Select, TreeSelect, message } from 'antd';
const Option = Select.Option;

import * as reportApi from '../apis/reportApi';

class SelectOtherReportPageModal extends Component {

    constructor(props){
        super(props);
        this.state = {
            allReports: {},
            selectedReportPages: null,
            reportValue: '',
            partValue: ''
        }
    }

    render() {
        const { lang, visible, pageType } = this.props;
        const { partValue, allReports={}, reportValue, selectedReportPages } = this.state;
        const reportsInPart = partValue && allReports[partValue] || [];

        const partDataSources = this.parseParts();

        let reportPages = [];
        if(reportValue && reportsInPart){
            const report = reportsInPart.find(item => item.id == reportValue);
            let detail = report.detail;
            if (report && typeUtility.isString(detail)) {
                detail = jsonUtility.parse(detail);
            }
            if(pageType == "mastPage"){
                reportPages = detail.mastPages || [];
            }else{
                reportPages = detail.pages || [];
            }
        }

        return (
            <ModalControl visible={visible} title={lang.importReportPage}
                        onOk={this.handleConfirmSelectedPage.bind(this)}
                        onCancel={this.handleCancelSelectedPage.bind(this)}>
                <div className="v-import-report-page-modal">
                    <div className="v-modal-tools">
                        <TreeSelect allowClear={true} treeData={partDataSources} value={partValue || undefined} treeDefaultExpandAll
                            placeholder={lang.selectPart} style={{ width: 200 }} dropdownStyle={{ maxHeight: 300, overflow: 'auto' }}
                            treeNodeFilterProp="label" showSearch={true} onSelect={this.handleSelectPartChange.bind(this)} />
                        <Select value={reportValue} onChange={this.handleSelectReport.bind(this)} style={{width: 200,marginLeft: 10}}>
                            {
                                reportsInPart.map(item => {
                                    return <Option value={item.id} key={item.id}>{item.name}</Option>;
                                })
                            }
                        </Select>
                    </div>
                    <ul className="v-report-page-list">
                        {
                            reportPages.map((page,index) => {
                                const { attributes, id } = page || {};
                                let title = '';
                                if(pageType == "mastPage"){
                                    const attribute = attributes && attributes.find(attr => attr.name == "mastPageName");
                                    title = attribute.value || lang.defineMastPageName(index + 1);
                                }else{
                                    const mastAttribute = attributes && attributes.find(attr => attr.name == "pageName");
                                    title = mastAttribute.value || lang.definePageName(index + 1);
                                }
                                
                                let fontAwesomeType = "square-o";
                                let fontClassName = "v-report-page-list-item-icon";
                                if(selectedReportPages && selectedReportPages.indexOf(id) != -1){
                                    fontAwesomeType = "check-square";
                                    fontClassName = "v-report-page-list-item-icon v-report-page-list-item-icon-selected";
                                }
                                return <li className="v-report-page-list-item" onClick={() => this.handleSelectReportPage(page)}>
                                    <span className={fontClassName}><FontAwesome type={fontAwesomeType}/></span>{title}
                                </li>;
                            })
                        }
                    </ul>
                </div>
            </ModalControl>
        )
    }

    componentDidMount(){
        this.isMountedComponent = true;
    }

    componentWillUnmount(){
        this.isMountedComponent = false;
    }

    handleSelectPartChange(partValue){
        this.setState({
            partValue: partValue
        },() => {
            partValue && this.getReportList(partValue);
        });
    }

    handleSelectReport(value){
        this.setState({
            reportValue: value
        });
    }

    handleSelectReportPage(page){
        const { selectedReportPages=[] } = this.state;
        const keys = [].concat(selectedReportPages);
        const index = keys.indexOf(page.id);
        if(index != -1){
            keys.splice(index,1);
        }else{
            keys.push(page.id);
        }
        this.setState({
            selectedReportPages: keys
        });
    }

    handleConfirmSelectedPage(){
        const { onConfirm } = this.props;
        const { partValue, allReports={}, reportValue, selectedReportPages } = this.state;
        const reportsInPart = partValue && allReports[partValue] || [];
        let selectedInfo = {};
        if(reportValue && reportsInPart){
            const report = reportsInPart.find(item => item.id == reportValue);
            report.detail && (selectedInfo = this.adjustReportTemplates(report.detail));
        }
        onConfirm && onConfirm(selectedInfo.selectedPages || [],selectedInfo.selectedMastPages || []);
    }

    handleCancelSelectedPage(){
        const { onCancel } = this.props;
        onCancel && onCancel();
    }

    adjustReportTemplates(detail){
        if (detail && typeUtility.isString(detail)) {
            detail = jsonUtility.parse(detail);
        }
        const { lang, pageType } = this.props;
        const { selectedReportPages } = this.state;
        const mastPageConfig = getMastPageInitConfig(lang);
        const mastPageAttributes = {};
        mastPageConfig.forEach(config => {
            mastPageAttributes[config.name] = config;
        });

        const pageConfig = getPageInitConfig(lang);
        const pageAttributes = {};
        pageConfig.forEach(config => {
            pageAttributes[config.name] = config;
        });

        const reportTpl = objectUtility.parseReportTemplateData(detail,mastPageAttributes,pageAttributes);
        const { mastPages, pages } = reportTpl || {};
        let selectedPages = [];
        let selectedMastPages = [];
        if(pageType == "mastPage"){
            mastPages && mastPages.forEach(page => {
                if(selectedReportPages && selectedReportPages.indexOf(page.id) != -1){
                    selectedMastPages.push(page);
                }
            });
        }else{
            pages && pages.forEach(page => {
                if(selectedReportPages && selectedReportPages.indexOf(page.id) != -1){
                    selectedPages.push(page);
                    const { attributes={} } = page || {};
                    const masterValue = attributes.master && attributes.master.value;
                    if(masterValue){
                        const masterPage = mastPages && mastPages.find(item => item.id == masterValue);
                        const selectedMastPage = selectedMastPages.find(item => item.id == masterValue);
                        !selectedMastPage && masterPage && selectedMastPages.push(masterPage);
                    }
                }
            });
        }
        
        return {selectedPages,selectedMastPages};
    }

    parseParts(){
        const { plants, projects, parts } = this.props;

        const projectObj = {};
        parts && parts.forEach(part => {
            const projectKey = part.get('projectId');
            const partsInProject = projectObj[projectKey] || [];
            const partName = part.get('name');
            const partId = part.get('id');
            partsInProject.push({
                label: partName,
                value: partId,
                key: partId
            });
            projectObj[projectKey] = partsInProject;
        });

        const plantObj = {};
        projects && projects.forEach(project => {
            const projectId = project.get('id');
            const plantId = project.get('plantId');
            const partsInProject = projectObj[projectId] || [];
            const projectsInPlant = plantObj[plantId] || [];
            projectsInPlant.push({
                label: project.get('name'),
                key: projectId,
                value: projectId,
                children: partsInProject,
                disabled: true
            });
            plantObj[plantId] = projectsInPlant;
        });

        const plantList = [];
        plants && plants.forEach(plant => {
            const plantName = plant.get('name');
            const plantId = plant.get('id');
            const projectsInPlant = plantObj[plantId] || [];
            plantList.push({
                label: plantName,
                key: plantId,
                value: plantId,
                children: projectsInPlant,
                disabled: true
            });
        });

        return plantList;
    }

    getReportList(partId){
        const { setError } = this.props;
        const { reports } = this.state;
        if(reports && reports[partId]){
            return;
        }
        const options = {
            targetType: 'part',
            targetId: partId,
            category: 'PartReport'
        };
        reportApi.listReports(options).then(({response,body}) => {
            if(this.isMountedComponent){
                const currentReports = Object.assign({},reports);
                currentReports[partId] = body.reports;
                this.setState({
                    allReports: currentReports
                });
            }
        }).catch(err => {
            if(this.isMountedComponent){
                setError && setError(err);
            }
        });
    }
}

export default reduxUtility.connectComponent({
    component: SelectOtherReportPageModal,
    stateProps: [
        'lang',
        'plants',
        'projects',
        'parts'
    ],
    actionProps: [
        'setError'
    ]
})