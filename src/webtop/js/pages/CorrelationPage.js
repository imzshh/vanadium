/**
 * Created by Administrator on 2016-6-27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';

class CorrelationPage extends Component {

    render(){
        const {shopId,partId,regionId} = this.props.params;
        const {routes,lang} = this.props;
        let part_id = '',region_id = '';
        if(!isNaN(parseInt(partId))){
            part_id = partId;
        }
        if(!isNaN(parseInt(regionId))){
            region_id = regionId;
        }
        let url = `/shops/${shopId}/parts/`;
        if(part_id){
            url = `/shops/${shopId}/parts/${part_id}/`;
        }
        if(region_id){
            url = `/shops/${shopId}/parts/${part_id}/regions/${region_id}/`;
        }
        if(routes){
            url = url + routes[2].path + '/';
        }
        const data = [{
            url: url + 'correlationCompute',
            label: lang.correlationCompute,
            name: 'correlationCompute'
        },{
            url: url + 'crossCorrelationParts',
            label: lang.crossCorrelationParts,
            name: 'crossCorrelationParts'
        },{
            url: url + 'correlationOrder',
            label: lang.correlationOrder,
            name: 'correlationOrder'
        }];

        return(
            <div>
                <div className="v-chart-page">
                    <ThreeLevelNav data={data}></ThreeLevelNav>
                    {this.props.children}
                </div>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: CorrelationPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});