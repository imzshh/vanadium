/**
 * Created by Administrator on 2016/6/21.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import DataDetailsNav from '../components/DataDetailsNav';

class DataDetailsPage extends Component {

    render(){
        const {shopId,partId,regionId} = this.props.params;
        let part_id = '',region_id = '';
        if(!isNaN(parseInt(partId))){
            part_id = partId;
        }
        if(!isNaN(parseInt(regionId))){
            region_id = regionId;
        }
        return(
            <div>
                <div className="v-main-container">
                    <DataDetailsNav shopId={shopId} partId={part_id} regionId={region_id} routers={this.props.routes}></DataDetailsNav>
                    <div className="v-main-wrap">
                        {this.props.children}
                    </div>
                </div>
            </div>
        )
    }
}

export default reduxUtility.connectComponent({
    component: DataDetailsPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});