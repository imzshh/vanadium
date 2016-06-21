/**
 * Created by Administrator on 2016/6/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import MiddleNav from '../components/MiddleNav';
import DataDetailsNav from '../components/DataDetailsNav';

class PartPage extends Component {

    render(){

        const {lang} = this.props;
        const {shopId,partId,regionId} = this.props.params;

        return(
            <div>
                <MiddleNav shopId={shopId} partId={partId} regionId={regionId} onGetPartId={this.getPartId.bind(this)}
                           onGetRegionId={this.getRegionId.bind(this)}/>
                <div className="v-main-container">
                    <DataDetailsNav shopId={shopId} partId={partId} regionId={regionId}></DataDetailsNav>
                    <div className="v-main-wrap">
                        {this.props.children}
                    </div>
                </div>
            </div>
        )
    }

    getPartId(partId){
        let {shopId} = this.props.params;
        let hash = window.location.hash;
        let pathArray = hash.split('/');
        let path = (pathArray[pathArray.length-1].split('?'))[0];
        let url = `/shops/${shopId}/parts/${partId}`;
        if(path != 'parts' && isNaN(parseInt(path))){
            url = `/shops/${shopId}/parts/${partId}/` + path;
        }
        this.context.router.push(url);
    }

    getRegionId(regionId){
        if(regionId){
            let {shopId,partId} = this.props.params;
            let hash = window.location.hash;
            let pathArray = hash.split('/');
            let path = (pathArray[pathArray.length-1].split('?'))[0];
            let url = `/shops/${shopId}/parts/${partId}/regions/${regionId}`;
            if(path != 'regions' && isNaN(parseInt(path))){
                url = `/shops/${shopId}/parts/${partId}/regions/${regionId}/` + path;
            }
            this.context.router.push(url);
        }
    }
}

PartPage.contextTypes = {
    router: PropTypes.object.isRequired
};

export default reduxUtility.connectComponent({
    component: PartPage,
    stateProps: [
        'lang'
    ],
    actionProps: [
    ]
});