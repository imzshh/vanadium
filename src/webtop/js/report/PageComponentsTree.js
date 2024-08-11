/**
 * Created by benyue.liu on 2017/5/27.
 */
import React, { Component } from 'react';
import * as reduxUtility from '../utilities/reduxUtility';
import { Tree } from 'antd';
const TreeNode = Tree.TreeNode;

class PageComponentsTree extends Component {
    render() {
        const { selectedKey, options, reportAttributes, lang } = this.props;
        const reportNodes = [];
        const pageNodes = [];
        const componentNodes = [];
        const { components, id } = options || {};
        if (components) {
            components.forEach((component) => {
                const componentName = this.getComponentNameByType(component.type);
                componentNodes.push(<TreeNode key={'_' + component.id} title={componentName} />);
            });
        }
        if (id) {
            pageNodes.push(
                <TreeNode key="current_page" title={lang.page}>
                    {componentNodes}
                </TreeNode>,
            );
        }
        if (reportAttributes) {
            reportNodes.push(
                <TreeNode key="report_one" title={lang.report}>
                    {pageNodes}
                </TreeNode>,
            );
        }
        return (
            <Tree defaultExpandedKeys={['report_one', 'current_page']} selectedKeys={[selectedKey]} onSelect={this.handleSelectTreeNode.bind(this)}>
                {reportNodes}
            </Tree>
        );
    }

    handleSelectTreeNode(keys) {
        const { onSelect, options } = this.props;
        const { components } = options || {};
        let currentComponentIndex = null;
        components &&
            components.forEach((component, index) => {
                if (keys[0] == '_' + component.id) {
                    currentComponentIndex = index;
                }
            });
        onSelect && onSelect(keys[0], currentComponentIndex);
    }

    getComponentNameByType(type) {
        const { lang } = this.props;
        let componentName = '';
        switch (type) {
            case 'boxPlotChart':
                componentName = lang.boxPlot;
                break;
            case 'controlChart':
                componentName = lang.controlChart;
                break;
            case 'ciiChart':
                componentName = lang.ciiReport;
                break;
            case 'cpOrPpChart':
                componentName = lang.cpCpkReport;
                break;
            case 'sampleInfo':
                componentName = lang.sampleInfo;
                break;
            case 'dimensionChart':
                componentName = lang.dimensionInfoBox;
                break;
            case 'FMOutOfToleranceDistributionChart':
                componentName = lang.FMOutOfToleranceDistributionChart;
                break;
            case 'histogramChart':
                componentName = lang.histogramChart;
                break;
            case 'image':
                componentName = lang.image;
                break;
            case 'line':
                componentName = lang.straightLine;
                break;
            case 'measuredValueInfo':
                componentName = lang.measuringValueInfo;
                break;
            case 'pagination':
                componentName = lang.pagination;
                break;
            case 'paretoChart':
                componentName = lang.paretoChart;
                break;
            case 'partSizeQualificationRate':
                componentName = lang.partSizeQualificationRateChart;
                break;
            case 'productQualityReport':
                componentName = lang.dimensionQualityDataGrid;
                break;
            case 'qualificationRateChart':
                componentName = lang.qualificationRateChart;
                break;
            case 'sixSigmaChart':
                componentName = lang.sixSigmaReport;
                break;
            case 'skeletonChart':
                componentName = lang.skeletonChart;
                break;
            case 'tendencyChart':
                componentName = lang.tendencyChart;
                break;
            case 'text':
                componentName = lang.text;
                break;
            case 'threeDimensionalDeviationVisualizationChart':
                componentName = lang.vehicleModel;
                break;
            case 'tidyDimensionChart':
                componentName = `${lang.dimensionInfoBox}(${lang.simplification})`;
                break;
        }
        return componentName;
    }
}

export default reduxUtility.connectComponent({
    component: PageComponentsTree,
    stateProps: ['lang'],
    actionProps: [],
});
