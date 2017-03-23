/**
 * Created by Administrator on 2016/6/13 0013.
 */
import React, {Component} from 'react';
import {Select,TreeSelect} from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';

class PointsSelect extends Component {

    render(){
        let {width,lang,value} = this.props;
        if(!width){
            width = "60%";
        }
        let data = this.handlerGetPoint();
        return (
            <div style={{display: 'inline'}}>
                <TreeSelect allowClear={true} treeData={data} value={value || undefined} treeDefaultExpandAll
                            placeholder={lang.pleaseSelectPoints} style={{ width: width }} dropdownStyle={{ maxHeight: 400, overflow: 'auto' }}
                            onSelect={this.handleSelectChange.bind(this)}/>
            </div>
        )
    }

    getModel(nowProps){
        const {partId} = nowProps;
        if(partId){
            const {parts} = nowProps;
            let model = parts.getById(partId);
            return model;
        }
        return null;
    }

    handleSelectChange(value){
        const {onSelected} = this.props;
        if(onSelected){
            onSelected(value);
        }
    }

    handlerGetPoint(){
        let dataSource = [];
        let {dimensions,regions,lang} = this.props;
        let model = this.getModel(this.props);
        if(model){
            dimensions = model.get('dimensions');
            regions = model.get('regions');
        }
        if(!dimensions){
            return dataSource;
        }
        const dimensionIdsInRegions = [];
        if (regions) {
            regions.forEach(region => {
                let dimensionIdsOfRegion = region.get('dimensionIds');
                const regionChildren = [];
                dimensions.forEach(dimension => {
                    if (dimensionIdsOfRegion.indexOf(dimension.get('id')) === -1) {
                        return;
                    }
                    let obj = {
                        label: dimension.get('code'),
                        value: dimension.get('id') + '',
                        key: 'dimension_'+ dimension.get('id')
                    };
                    dimensionIdsInRegions.push(dimension.get('id'));
                    regionChildren.push(obj);
                });
                regionChildren.length && dataSource.push({
                    label: region.get('code'),
                    value: region.get('id') + '',
                    key: 'region_'+ region.get('id'),
                    disabled: true,
                    children: regionChildren
                });
            });
        }
        const dimensionsNoRegion = [];
        dimensions.forEach(dimension => {
            if(dimensionIdsInRegions.indexOf(dimension.get('id')) !== -1){
                return;
            }
            let featureName = dimension.get('code');
            let obj = {
                label: featureName,
                value: dimension.get('id') + '',
                key: 'dimension_'+ dimension.get('id')
            };
            dimensionsNoRegion.push(obj);
        });
        dimensionsNoRegion.length && dataSource.push({
            label: lang.pointsWithoutAnyRegion,
            value: 'no-region',
            key: 'no-region',
            disabled: true,
            children: dimensionsNoRegion
        });
        return dataSource;
    }
}

export default reduxUtility.connectComponent({
    component: PointsSelect,
    stateProps: [
        'lang',
        'appState',
        'dimensions',
        'parts',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});