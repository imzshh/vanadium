/**
 * Created by Administrator on 2016/6/13 0013.
 */
import React, {Component} from 'react';
import {Select} from 'antd';
import * as reduxUtility from '../utilities/reduxUtility';

const Option = Select.Option;

class PointsSelect extends Component {

    render(){
        let {width,lang,regionId,value} = this.props;
        if(!width){
            width = "60%";
        }
        let data = this.handlerGetPoint(regionId);
        let options = [];
        if(data){
            data.forEach(item => {
                options.push(<Option key={item.key} value={item.key}>{item.name}</Option>);
            });
        }
        let selectHtml = <Select allowClear={true} showSearch optionFilterProp="children" placeholder={lang.pleaseSelectPoints} style={{ width: width }}
                                 onChange={this.handleSelectChange.bind(this)}>{options}</Select>;
        if(value){
            selectHtml = <Select allowClear={true} showSearch value={value} optionFilterProp="children" placeholder={lang.pleaseSelectPoints} style={{ width: width }}
                                 onChange={this.handleSelectChange.bind(this)}>{options}</Select>;
        }
        return (
            <div style={{display: 'inline'}}>
                {selectHtml}
            </div>
        )
    }

    componentWillReceiveProps(nextProps){
        const {partId} = nextProps;
        if(partId && !isNaN(parseInt(partId))){
            const {models} = nextProps;
            let model = models.getById(partId);
            if(model){
                let features = model.get('features');
                if(!features){
                    this.props.getModelDetailRequest({modelId:partId});
                }
            }
        }
    }

    getModel(nowProps){
        const {partId} = nowProps;
        if(partId && !isNaN(parseInt(partId))){
            const {models} = nowProps;
            let model = models.getById(partId);
            return model;
        }
        return null;
    }

    handleSelectChange(value){
        if(this.props.onSelected){
            this.props.onSelected(value);
        }
    }

    handlerGetPoint(regionId){
        let dataSource = [];
        let {features,regions} = this.props;
        let model = this.getModel(this.props);
        if(model){
            features = model.get('features');
            regions = model.get('regions');
        }
        if(!features){
            return;
        }
        if(regionId && !isNaN(parseInt(regionId))){
            if (regions) {
                regions.forEach(region => {
                    if(regionId == region.get('id')){
                        let dimensionIdsOfRegion = region.get('dimensionIds');
                        features.forEach(feature => {
                            let dimensions = feature.get('dimensions');
                            dimensions.forEach(dimension => {
                                if (dimensionIdsOfRegion.indexOf(dimension.get('id')) === -1) {
                                    return;
                                }
                                let featureName = feature.get('name');
                                if(dimension.get('code')){
                                    featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                                }
                                let obj = {
                                    name: featureName,
                                    key: dimension.get('id')
                                };
                                dataSource.push(obj);
                            });
                        });
                    }
                });
            }
        }else{
            features.forEach(feature => {
                let dimensions = feature.get('dimensions');
                dimensions.forEach(dimension => {
                    let featureName = feature.get('name');
                    if(dimension.get('code')){
                        featureName = feature.get('name') + '[' + dimension.get('code') + ']';
                    }
                    let obj = {
                        name: featureName,
                        key: dimension.get('id')
                    };
                    dataSource.push(obj);
                });
            });
        }
        return dataSource;
    }
}

export default reduxUtility.connectComponent({
    component: PointsSelect,
    stateProps: [
        'lang',
        'appState',
        'features',
        'models',
        'regions'
    ],
    actionProps: [
        'setError',
        'getModelDetailRequest'
    ]
});