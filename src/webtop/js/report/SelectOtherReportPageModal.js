import React, { Component } from 'react';
import uuid from 'node-uuid';
import * as objectUtility from '../utilities/objectUtility';
import * as reduxUtility from '../utilities/reduxUtility';
import * as jsonUtility from '../utilities/jsonUtility.js';
import * as typeUtility from '../utilities/typeUtility.js';

import { getMastPageInitConfig } from './mastPageFormInitConfig';
import { getPageInitConfig } from './pageFormInitConfig';

import FontAwesome from 'FontAwesome';
import ModalControl from '../components/ModalControl';
import { Select, Input, Button, TreeSelect, message } from 'antd';
const Option = Select.Option;

import * as reportApi from '../apis/reportApi';

class SelectOtherReportPageModal extends Component {
    constructor(props) {
        super(props);
        this.state = {
            allReports: {},
            selectedReportPages: null,
            reportValue: undefined,
            partValue: undefined,
            masterValue: undefined,
        };
    }

    render() {
        const { lang, visible, pageType } = this.props;
        const { partValue, allReports = {}, reportValue, selectedReportPages, masterValue } = this.state;
        const partKeys = (partValue && partValue.split('_')) || [];
        let reportsInPart = [];
        if (partKeys[0] == 'part' && partKeys[1]) {
            reportsInPart = allReports[partKeys[1]] || [];
        }

        const partDataSources = this.parseParts();

        let reportPages = [];
        let mastPages = [];
        if (reportValue && reportsInPart) {
            const report = reportsInPart.find((item) => item.id == reportValue);
            let detail = (report && report.detail) || {};
            if (report && typeUtility.isString(detail)) {
                detail = jsonUtility.parse(detail);
            }
            mastPages = detail.mastPages || [];
            if (pageType == 'mastPage') {
                reportPages = detail.mastPages || [];
            } else {
                reportPages = detail.pages || [];
            }
        }

        const footerDOM = (
            <div>
                {pageType != 'mastPage' && (
                    <span style={{ float: 'left' }}>
                        <Select placeholder={lang.selectMasterPage} style={{ width: 200 }} value={masterValue} onChange={this.handleSelectMaster.bind(this)}>
                            {mastPages &&
                                mastPages.map((item, index) => {
                                    const { id, attributes } = item;
                                    const attribute = attributes && attributes.find((attr) => attr.name == 'mastPageName');
                                    const title = attribute.value || lang.defineMastPageName(index + 1);
                                    return (
                                        <Option key={id} value={id}>
                                            {title}
                                        </Option>
                                    );
                                })}
                        </Select>
                    </span>
                )}

                <Button onClick={this.handleCancelSelectedPage.bind(this)}>{lang.cancel}</Button>
                <Button type="primary" onClick={this.handleConfirmSelectedPage.bind(this, true)}>
                    添加到当前页
                </Button>
                <Button type="primary" onClick={this.handleConfirmSelectedPage.bind(this, false)}>
                    添加到尾页
                </Button>
            </div>
        );

        return (
            <ModalControl visible={visible} title={lang.importReportPage} footer={footerDOM} onCancel={this.handleCancelSelectedPage.bind(this)}>
                <div className="v-import-report-page-modal">
                    <div className="v-modal-tools">
                        <span>
                            {lang.part}:{' '}
                            <TreeSelect
                                allowClear={true}
                                treeData={partDataSources}
                                value={partValue || undefined}
                                treeDefaultExpandAll
                                placeholder={lang.selectPart}
                                style={{ width: 200, marginRight: 10 }}
                                dropdownStyle={{ maxHeight: 300, overflow: 'auto' }}
                                treeNodeFilterProp="label"
                                showSearch={true}
                                onSelect={this.handleSelectPartChange.bind(this)}
                            />
                        </span>
                        <span>
                            {lang.report}:{' '}
                            <Select value={reportValue} placeholder={lang.selectReport} onChange={this.handleSelectReport.bind(this)} style={{ width: 200 }}>
                                {reportsInPart.map((item) => {
                                    return (
                                        <Option value={item.id} key={item.id}>
                                            {item.name}
                                        </Option>
                                    );
                                })}
                            </Select>
                        </span>
                    </div>
                    <ul className="v-report-page-list">
                        {reportPages.map((page, index) => {
                            const { attributes, id } = page || {};
                            let title = '';
                            if (pageType == 'mastPage') {
                                const attribute = attributes && attributes.find((attr) => attr.name == 'mastPageName');
                                title = attribute.value || lang.defineMastPageName(index + 1);
                            } else {
                                const mastAttribute = attributes && attributes.find((attr) => attr.name == 'pageName');
                                title = mastAttribute.value || lang.definePageName(index + 1);
                            }

                            let fontAwesomeType = 'square-o';
                            let fontClassName = 'v-report-page-list-item-icon';
                            if (selectedReportPages && selectedReportPages.indexOf(id) != -1) {
                                fontAwesomeType = 'check-square';
                                fontClassName = 'v-report-page-list-item-icon v-report-page-list-item-icon-selected';
                            }
                            return (
                                <li className="v-report-page-list-item" onClick={() => this.handleSelectReportPage(page)}>
                                    <span className={fontClassName}>
                                        <FontAwesome type={fontAwesomeType} />
                                    </span>
                                    {title}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            </ModalControl>
        );
    }

    componentDidMount() {
        this.isMountedComponent = true;
    }

    componentWillUnmount() {
        this.isMountedComponent = false;
    }

    handleSelectMaster(value) {
        this.setState({
            masterValue: value,
        });
    }

    handleSelectPartChange(value, node) {
        this.setState(
            {
                partValue: value,
            },
            () => {
                const keys = value.split('_');
                if (keys[0] == 'part') {
                    keys[1] && this.getReportList(parseInt(keys[1], 10));
                }
            },
        );
    }

    handleSelectReport(value) {
        this.setState({
            reportValue: value,
        });
    }

    handleSelectReportPage(page) {
        const { selectedReportPages = [] } = this.state;
        const keys = [].concat(selectedReportPages);
        const index = keys.indexOf(page.id);
        if (index != -1) {
            keys.splice(index, 1);
        } else {
            keys.push(page.id);
        }
        this.setState({
            selectedReportPages: keys,
        });
    }

    handleConfirmSelectedPage(isCurrent) {
        console.log('isCurrent', isCurrent);
        const { onConfirm, pageNum } = this.props;
        const { partValue, allReports = {}, reportValue, selectedReportPages } = this.state;
        const partKeys = (partValue && partValue.split('_')) || [];
        let selectedInfo = {};
        if (partKeys[0] == 'part' && partKeys[1]) {
            const reportsInPart = allReports[partKeys[1]] || [];
            if (reportValue && reportsInPart) {
                const report = reportsInPart.find((item) => item.id == reportValue);
                report.detail && (selectedInfo = this.adjustReportTemplates(report.detail));
            }
        }
        onConfirm && onConfirm(selectedInfo.selectedPages || [], selectedInfo.selectedMastPages || [], isCurrent ? pageNum : undefined);
    }

    handleCancelSelectedPage() {
        const { onCancel } = this.props;
        onCancel && onCancel();
    }

    adjustReportTemplates(detail) {
        if (detail && typeUtility.isString(detail)) {
            detail = jsonUtility.parse(detail);
        }
        const { lang, pageType } = this.props;
        const { selectedReportPages = [], masterValue } = this.state;
        const mastPageConfig = getMastPageInitConfig(lang);
        const mastPageAttributes = {};
        mastPageConfig.forEach((config) => {
            mastPageAttributes[config.name] = config;
        });

        const pageConfig = getPageInitConfig(lang);
        const pageAttributes = {};
        pageConfig.forEach((config) => {
            pageAttributes[config.name] = config;
        });

        const reportTpl = objectUtility.parseReportTemplateData(detail, mastPageAttributes, pageAttributes);
        const { mastPages, pages } = reportTpl || {};
        let selectedPages = [];
        let selectedMastPages = [];
        if (pageType == 'mastPage') {
            mastPages &&
                mastPages.forEach((page) => {
                    if (selectedReportPages && selectedReportPages.indexOf(page.id) != -1) {
                        selectedMastPages.push(Object.assign({}, page, { id: uuid.v1() }));
                    }
                });
        } else {
            if (masterValue) {
                const mastPage = mastPages && mastPages.find((page) => page.id == masterValue);
                mastPage && selectedMastPages.push(Object.assign({}, mastPage, { id: uuid.v1() }));
            }
            pages &&
                pages.forEach((page) => {
                    if (selectedReportPages && selectedReportPages.indexOf(page.id) != -1) {
                        const { attributes = {} } = page || {};
                        attributes.master && (attributes.master.value = '');
                        selectedPages.push(Object.assign({}, page, { id: uuid.v1() }));
                        // const masterValue = attributes.master && attributes.master.value;
                        // if(masterValue){
                        //     const masterPage = mastPages && mastPages.find(item => item.id == masterValue);
                        //     const selectedMastPage = selectedMastPages.find(item => item.id == masterValue);
                        //     !selectedMastPage && masterPage && selectedMastPages.push(masterPage);
                        // }
                    }
                });
        }

        return { selectedPages, selectedMastPages };
    }

    parseParts() {
        const { plants, projects, parts } = this.props;

        const projectObj = {};
        parts &&
            parts.forEach((part) => {
                const projectKey = part.get('projectId');
                const partsInProject = projectObj[projectKey] || [];
                const partName = part.get('name');
                const partId = part.get('id');
                partsInProject.push({
                    label: partName,
                    value: 'part_' + partId,
                    key: partId,
                });
                projectObj[projectKey] = partsInProject;
            });

        const plantObj = {};
        projects &&
            projects.forEach((project) => {
                const projectId = project.get('id');
                const plantId = project.get('plantId');
                const partsInProject = projectObj[projectId] || [];
                const projectsInPlant = plantObj[plantId] || [];
                projectsInPlant.push({
                    label: project.get('name'),
                    key: projectId,
                    value: 'project_' + projectId,
                    children: partsInProject,
                });
                plantObj[plantId] = projectsInPlant;
            });

        const plantList = [];
        plants &&
            plants.forEach((plant) => {
                const plantName = plant.get('name');
                const plantId = plant.get('id');
                const projectsInPlant = plantObj[plantId] || [];
                plantList.push({
                    label: plantName,
                    key: plantId,
                    value: 'plant_' + plantId,
                    children: projectsInPlant,
                });
            });

        return plantList;
    }

    getReportList(partId) {
        const { setError } = this.props;
        const { reports } = this.state;
        if (reports && reports[partId]) {
            return;
        }
        const options = {
            targetType: 'part',
            targetId: partId,
            category: 'PartReport',
            includeDetail: true,
        };
        reportApi
            .listReports(options)
            .then(({ response, body }) => {
                if (this.isMountedComponent) {
                    const currentReports = Object.assign({}, reports);
                    currentReports[partId] = body.reports;
                    this.setState({
                        allReports: currentReports,
                    });
                }
            })
            .catch((err) => {
                if (this.isMountedComponent) {
                    setError && setError(err);
                }
            });
    }
}

export default reduxUtility.connectComponent({
    component: SelectOtherReportPageModal,
    stateProps: ['lang', 'plants', 'projects', 'parts'],
    actionProps: ['setError'],
});
