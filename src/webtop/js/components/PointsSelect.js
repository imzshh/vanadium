/**
 * Created by Administrator on 2016/6/13 0013.
 */
import React, { Component } from 'react';
import { TreeSelect } from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';

class PointsSelect extends Component {
    constructor(props) {
        super(props);
        this.state = {
            dataSource: [],
        };
    }

    render() {
        const { width, lang, value } = this.props;
        const { dataSource } = this.state;
        return (
            <div style={{ display: 'inline' }}>
                <TreeSelect
                    allowClear={true}
                    treeData={dataSource}
                    value={value || undefined}
                    treeDefaultExpandAll
                    placeholder={lang.pleaseSelectPoints}
                    style={{ width: width || '60%' }}
                    dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                    treeNodeFilterProp="label"
                    showSearch={true}
                    onSelect={this.handleSelectChange.bind(this)}
                />
            </div>
        );
    }

    componentDidMount() {
        this.handlerGetPoint();
    }

    componentDidUpdate(nextProps) {
        if (nextProps.dimensions !== this.props.dimensions) {
            this.handlerGetPoint();
        }
    }

    getModel() {
        const { partId } = this.props;
        if (partId) {
            const { parts } = this.props;
            return parts.getById(partId);
        }
        return null;
    }

    handleSelectChange(value) {
        const { onSelected } = this.props;
        onSelected && onSelected(value);
    }

    handlerGetPoint() {
        let dataSource = [];
        let { lang } = this.props;
        let model = this.getModel();
        let dimensions = [],
            regions = [];
        if (model) {
            dimensions = model.get('dimensions');
            regions = model.get('regions');
        }
        const { dimensionsInRegionObj, dimensionsNoRegion } = this.getDimensionData(dimensions, regions);
        if (regions) {
            regions.forEach((region) => {
                let dimensionIdsOfRegion = region.get('dimensionIds');
                const regionChildren = [];
                dimensionIdsOfRegion &&
                    dimensionIdsOfRegion.forEach((dimensionId) => {
                        const currentDimension = dimensionsInRegionObj['dimension_' + dimensionId];
                        currentDimension && regionChildren.push(currentDimension);
                    });
                regionChildren.length &&
                    dataSource.push({
                        label: region.get('code'),
                        value: 'region_' + region.get('id'),
                        key: 'region_' + region.get('id'),
                        disabled: true,
                        children: regionChildren,
                    });
            });
        }
        dimensionsNoRegion.length &&
            dataSource.push({
                label: lang.pointsWithoutAnyRegion,
                value: 'no-region',
                key: 'no-region',
                disabled: true,
                children: dimensionsNoRegion,
            });
        this.setState({
            dataSource,
        });
    }

    getRegionData(regions) {
        let dimensionIdList = [];
        regions &&
            regions.forEach((region) => {
                const dimensionIdsOfRegion = region.get('dimensionIds');
                dimensionIdsOfRegion &&
                    dimensionIdsOfRegion.forEach((id) => {
                        dimensionIdList.push(id);
                    });
            });
        return dimensionIdList;
    }

    getDimensionData(dimensions, regions) {
        const dimensionsInRegionObj = {};
        const dimensionsNoRegion = [];
        const dimensionIdsInRegion = this.getRegionData(regions);
        dimensions &&
            dimensions.forEach((dimension) => {
                let featureName = dimension.get('code');
                let obj = {
                    label: featureName,
                    value: dimension.get('id') + '',
                    key: 'dimension_' + dimension.get('id'),
                };
                if (dimensionIdsInRegion.indexOf(dimension.get('id')) !== -1) {
                    dimensionsInRegionObj['dimension_' + dimension.get('id')] = obj;
                    return;
                }
                dimensionsNoRegion.push(obj);
            });
        return { dimensionsInRegionObj, dimensionsNoRegion };
    }
}

export default reduxUtility.connectComponent({
    component: PointsSelect,
    stateProps: ['lang', 'appState', 'parts', 'regions'],
    actionProps: ['getModelDetailRequest'],
});
