/**
 * Created by Administrator on 2016/6/20.
 */
import React, {Component, PropTypes} from 'react';
import * as reduxUtility from '../utilities/reduxUtility';

import MiddleNav from '../components/MiddleNav';

class PartPage extends Component {

    render(){

        const {lang,routes} = this.props;
        const {shopId,partId,regionId} = this.props.params;
        let current = '';
        if(routes[2] || (partId && isNaN(parseInt(partId)))){
            current = routes[2] ? routes[2].path : partId;
        }
        return(
            <div>
                <MiddleNav current={current} shopId={shopId} partId={partId} regionId={regionId} onGetPartId={this.getPartId.bind(this)}
                           onGetRegionId={this.getRegionId.bind(this)} context={this.context.router}/>
                {this.props.children}
            </div>
        )
    }

    componentWillMount(){
        const {shopId,partId} = this.props.params;
        if(!partId){
            let url = `/shops/${shopId}/parts/overView`;
            this.context.router.push(url);
        }
    }

    getPartId(id){
        let {shopId,partId} = this.props.params;
        let {routes} = this.props;
        let url = `/shops/${shopId}/parts/${id}`;
        if(routes){
            if(routes.length == 2){
                url = url + '/' + partId;
            }else if(routes.length == 3){
                let path = this.getThirdStageRoutes(routes[2].path);
                url = url + '/' + path;
            }else if(routes.length == 4){
                let path2 = this.getThirdStageRoutes(routes[2].path);
                url = url + '/' + path2 + '/' + routes[3].path;
            }
        }
        this.context.router.push(url);
    }

    getRegionId(regionId){
        if(regionId){
            let {shopId,partId} = this.props.params;
            let {routes} = this.props;
            let url = `/shops/${shopId}/parts/${partId}/regions/${regionId}`;
            if(routes){
                if(routes.length == 2){
                    url = url + '/' + partId;
                }else if(routes.length == 3){
                    let path = this.getThirdStageRoutes(routes[2].path);
                    url = url + '/' + path;
                }else if(routes.length == 4){
                    let path2 = this.getThirdStageRoutes(routes[2].path);
                    url = url + '/' + path2 + '/' + routes[3].path;
                }
            }
            this.context.router.push(url);
        }
    }

    getThirdStageRoutes(path){
        let {pointId} = this.props.params;
        if(path.indexOf('points') !== -1){
            path = 'points';
            if(pointId && !isNaN(parseInt(pointId))){
                path = `points/${pointId}`;
            }
            if(pointId && isNaN(parseInt(pointId))){
                path = 'points/' + pointId;
            }
        }
        return path;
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