/**
 * Created by benyue.liu on 2017/4/9.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { getFormConfig } from './reportFormConfigIndex';
import { getDataSourceConfig } from './dataSourceConfig/configIndex';
import { Tabs } from 'antd';
const TabPane = Tabs.TabPane;
import AttributesForm from './AttributesForm';
import PageComponentsTree from './PageComponentsTree';
import ReportDataSourcesTree from './ReportDataSourcesTree';
import { getMastPageInitConfig } from './mastPageFormInitConfig';
import { getPageInitConfig } from './pageFormInitConfig';
import { getReportInitConfig } from './reportFormInitConfig';

class ReportParamsSetBox extends Component {
    constructor(props) {
        super(props);
        this.state = {
            selectedTabKey: 'components',
        };
    }

    render() {
        const { lang, state, reportTpl, pageIndex, dataSource, selectedKey, params, pageSetting, pageType } = this.props;
        const { selectedTabKey } = this.state;
        let formConfig = [];
        let pageAttributes = [];
        let dataSourcesJson = {};
        let allDataSources = [];
        let currentFormItems = {};
        let formLevel = '';
        let attributeObj = {};
        let isGroup = false;
        let currentPage = null;
        let currentMastPage = null;
        let currentComponentType = null;
        let stateViewReportAttributes = {};
        const { pages, attributes, dataSources, mastPages } = reportTpl || {};
        if (state == 'view') {
            const { partId } = params || {};
            const stateViewReportConfig = getReportInitConfig(lang, partId);
            stateViewReportAttributes = this.getFormAttributesNewVersion(attributes, stateViewReportConfig);
        }
        if (state != 'view' && 'report_one' == selectedKey) {
            const { partId } = params || {};
            const reportConfig = getReportInitConfig(lang, partId);
            currentFormItems = this.getFormAttributesNewVersion(attributes, reportConfig);
            formLevel = 'report';
        }
        dataSources &&
            Object.keys(dataSources).forEach((key) => {
                const { type, name } = dataSources[key];
                const dataSourceList = dataSourcesJson[type] || [];
                dataSourceList.push({ value: name, name: name });
                allDataSources.push({ value: name, name: name });
                dataSourcesJson[type] = dataSourceList;
                if (key == selectedKey) {
                    formLevel = 'dataSource';
                    attributeObj = dataSources[key].attributes;
                    formConfig = getDataSourceConfig(lang, type);
                }
            });
        if (pageType == 'mastPage') {
            if (mastPages && pageIndex != null) {
                currentMastPage = mastPages[pageIndex];
                if (currentMastPage) {
                    if ('current_page' == selectedKey) {
                        formLevel = 'page';
                        const mastPageConfig = getMastPageInitConfig(lang);
                        currentFormItems = this.getFormAttributesNewVersion(currentMastPage.attributes, mastPageConfig);
                    }
                    const components = currentMastPage.components;
                    pageAttributes = currentMastPage.attributes;
                    components &&
                        components.forEach((component, index) => {
                            if ('_' + component.id == selectedKey) {
                                isGroup = true;
                                formLevel = 'component';
                                attributeObj = component.attributes;
                                currentComponentType = component.type;
                                formConfig = getFormConfig(lang, component.type);
                            }
                        });
                }
            }
        } else {
            if (pages && pageIndex != null) {
                currentPage = pages[pageIndex];
                let mastPageOptions = [];
                mastPages &&
                    mastPages.forEach((mast, index) => {
                        const mastAttributes = mast.attributes || {};
                        const { value } = mastAttributes.mastPageName || {};
                        mastPageOptions.push({
                            value: mast.id,
                            name: value || lang.defineMastPageName(index + 1),
                        });
                    });
                if (currentPage) {
                    if ('current_page' == selectedKey) {
                        formLevel = 'page';
                        const pageConfig = getPageInitConfig(lang);
                        currentFormItems = this.getFormAttributesNewVersion(currentPage.attributes, pageConfig);
                        if (currentFormItems.master) {
                            const masterControlProps = currentFormItems.master.controlProps || {};
                            masterControlProps.children = mastPageOptions;
                            currentFormItems.master.controlProps = masterControlProps;
                        }
                    }
                    const components = currentPage.components;
                    pageAttributes = currentPage.attributes;
                    components &&
                        components.forEach((component, index) => {
                            if ('_' + component.id == selectedKey) {
                                isGroup = true;
                                formLevel = 'component';
                                attributeObj = component.attributes;
                                currentComponentType = component.type;
                                formConfig = getFormConfig(lang, component.type);
                            }
                        });
                }
            }
        }
        formConfig &&
            formConfig.forEach((item) => {
                const attribute = attributeObj[item.name] || {};
                let controlProps = (attribute && attribute.controlProps) || {};
                if (item.controlProps) {
                    controlProps = Object.assign({}, controlProps, item.controlProps);
                }
                if (item.controlType == 'region' && attributeObj.regionId) {
                    controlProps = Object.assign({}, controlProps, item.controlProps, { regionId: attributeObj.regionId.value });
                }
                const { type } = controlProps || {};
                if (currentComponentType == 'pagination' && item.name == 'paginationType') {
                    const { pageNum = 1, total = 1 } = pageSetting || {};
                    controlProps.children = [
                        {
                            value: 'normal',
                            name: pageNum,
                        },
                        {
                            value: 'normalFull',
                            name: `${pageNum}/${total}`,
                        },
                        {
                            value: 'pageNumShort',
                            name: lang.pageNumShort(pageNum),
                        },
                        {
                            value: 'pageNumFull',
                            name: lang.pageNumFull(pageNum, total),
                        },
                        {
                            value: 'pageOf',
                            name: `Page: ${pageNum} of ${total}`,
                        },
                    ];
                    attribute.controlProps = controlProps;
                }
                if (item.name == 'DataSourceName' && item.controlType == 'select') {
                    if (!type) {
                        controlProps.children = allDataSources;
                    } else {
                        controlProps.children = dataSourcesJson[type] || [];
                    }
                    attribute.controlProps = controlProps;
                }
                currentFormItems[item.name] = Object.assign({}, item, attribute);
            });
        if (state == 'view' && selectedTabKey == 'components') {
            return (
                <div className="v-report-set-content v-report-tool-wrapper">
                    <Tabs activeKey={selectedTabKey} onChange={this.handleSwitchSettingTab.bind(this)}>
                        <TabPane key="components" tab={lang.attribute}></TabPane>
                        <TabPane key="dataSources" tab={lang.dataSource}></TabPane>
                    </Tabs>
                    <div className="v-view-report-attributes">
                        <AttributesForm
                            state="view"
                            formItems={stateViewReportAttributes}
                            dataSource={dataSource}
                            level="report"
                            onChange={this.handleListenCurrentFormChange.bind(this)}
                        />
                    </div>
                </div>
            );
        }
        return (
            <div className="v-report-set-content v-report-tool-wrapper">
                <div className="v-attribute-component-tree">
                    <Tabs activeKey={selectedTabKey} onChange={this.handleSwitchSettingTab.bind(this)}>
                        <TabPane key="components" tab={lang.attribute}>
                            <PageComponentsTree
                                options={pageType == 'mastPage' ? currentMastPage : currentPage}
                                reportAttributes={attributes}
                                selectedKey={selectedKey}
                                onSelect={this.handleSelectTreeNode.bind(this)}
                            />
                        </TabPane>
                        <TabPane key="dataSources" tab={lang.dataSource}>
                            <ReportDataSourcesTree
                                options={dataSources}
                                selectedKey={selectedKey}
                                deleteBtn={state != 'view'}
                                addBtn={state != 'view'}
                                onDeleteNode={this.handleDeleteCurrentDataSource.bind(this)}
                                onSelect={this.handleSelectTreeNode.bind(this)}
                                onAddDataSource={this.handleAddDataSourceOk.bind(this)}
                            />
                        </TabPane>
                    </Tabs>
                </div>
                <div className="v-attribute-component-form">
                    <AttributesForm
                        formItems={currentFormItems}
                        reportFormItems={attributes}
                        dataSource={dataSource}
                        level={formLevel}
                        isGroup={isGroup}
                        pageFormItems={pageAttributes}
                        params={params}
                        pageSetting={pageSetting}
                        formState={selectedKey}
                        onChange={this.handleListenCurrentFormChange.bind(this)}
                    />
                </div>
            </div>
        );
    }

    shouldComponentUpdate(nextProps, nextState) {
        const { isUpdate, selectedKey, lang } = this.props;
        const { selectedTabKey } = this.state;
        return nextProps.isUpdate != isUpdate || nextState.selectedTabKey != selectedTabKey || nextProps.selectedKey != selectedKey || nextProps.lang != lang;
    }

    componentWillReceiveProps(nextProps) {
        const { selectedKey, reportTpl } = nextProps;
        if (selectedKey != this.props.selectedKey && selectedKey) {
            const { dataSources } = reportTpl || {};
            this.setState({
                selectedTabKey: dataSources && dataSources[selectedKey] ? 'dataSources' : 'components',
            });
        }
    }

    handleDeleteCurrentDataSource(key, name) {
        const { onDeleteDataSource } = this.props;
        onDeleteDataSource && onDeleteDataSource(key, name);
    }

    getFormAttributesNewVersion(oldAttributeJson = {}, newAttributeArray) {
        const newAttributeJson = {};
        const attributeKeys = [];
        newAttributeArray &&
            newAttributeArray.forEach((attribute) => {
                attribute.name && attributeKeys.push(attribute.name);
                const currentAttribute = oldAttributeJson[attribute.name];
                if (!currentAttribute) {
                    oldAttributeJson[attribute.name] = attribute;
                } else {
                    oldAttributeJson[attribute.name] = Object.assign({}, attribute, currentAttribute, { controlProps: attribute.controlProps });
                }
            });
        Object.keys(oldAttributeJson).forEach((key) => {
            const item = oldAttributeJson[key];
            if (attributeKeys.indexOf(key) > -1 || item.isUserDefined) {
                newAttributeJson[key] = item;
            }
        });
        return newAttributeJson;
    }

    handleAddDataSourceOk(dataSource) {
        const { onDataChange } = this.props;
        onDataChange && onDataChange(dataSource);
    }

    handleSelectTreeNode(key, index) {
        const { onTreeSelect } = this.props;
        onTreeSelect && onTreeSelect(key, index);
    }

    handleListenCurrentFormChange(formItems) {
        const { onChange } = this.props;
        const { selectedTabKey } = this.state;
        onChange && onChange(formItems, selectedTabKey);
    }

    handleSwitchSettingTab(key) {
        this.setState(
            {
                selectedTabKey: key,
            },
            () => {
                const { onTreeSelect, state } = this.props;
                const reportKey = state == 'view' && key == 'components' ? 'report_one' : null;
                onTreeSelect && onTreeSelect(reportKey);
            },
        );
    }
}

export default reduxUtility.connectComponent({
    component: ReportParamsSetBox,
    stateProps: ['lang'],
    actionProps: [],
});
