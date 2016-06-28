/**
 * Created by Administrator on 2016-6-27.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import ThreeLevelNav from '../components/ThreeLevelNav';

class CorrelationPage extends Component {

    render(){
        const {routes,lang} = this.props;
        let url = this.getUrl();
        const data = [{
            url: url + 'correlationScatter',
            label: lang.correlationScatter,
            name: 'correlationScatter'
        },{
            url: url + 'correlationTrendChart',
            label: lang.correlationTrendChart,
            name: 'correlationTrendChart'
        },{
            url: url + 'correlationMatrix',
            label: lang.correlationMatrix,
            name: 'correlationMatrix'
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
                    <ThreeLevelNav data={data} routes={routes}></ThreeLevelNav>
                    {this.props.children}
                </div>
            </div>
        )
    }

    componentWillMount(){
        const {routes} = this.props;
        if(!routes[3]){
            let url = this.getUrl() + 'correlationScatter';
            this.context.router.push(url);
        }
    }

    getUrl(){
        const {shopId,partId,regionId} = this.props.params;
        const {routes} = this.props;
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
        if(routes[2]){
            url = url + routes[2].path + '/';
        }
        return url;
    }
}

CorrelationPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: CorrelationPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});